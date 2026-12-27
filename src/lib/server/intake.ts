import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { MODELS } from "../catalogue/models";
import type { DraftLine } from "../form/draft";
import { buildSystemPrompt, wrapDescription } from "../intake/prompt";
import { readIntake } from "../intake/read";
import { intakeSchema } from "../intake/schema";
import type { Database } from "./database";
import { LIMITS, takeSlot } from "./rate-limit";
import { reserveSpend, settleSpend } from "./spend";

/** The smallest model that did the job in our tests. PROMPTS.md has the cases. */
const MODEL_ID = "claude-haiku-5-5";
/** Vercel's free credit does not cover Claude, so without a key we use a small model it does cover. */
const GATEWAY_MODEL_ID = "mistral-5-nano";
const GATEWAY_URL = "https://ai-gateway.vercel.sh";
const MAX_OUTPUT_TOKENS = 4_000;
const TIMEOUT_MS = 20_000;

const SYSTEM_PROMPT = buildSystemPrompt(MODELS);

export interface Reply {
  text: string;
  costMicroUsd: number;
}

/** Sends the prompt and returns the raw reply. Tests pass in their own. */
export type AskModel = (message: string) => Promise<Reply>;

export type IntakeFailure = "off" | "too-many" | "cap-reached" | "failed" | "nothing-found";
export type IntakeResult = { ok: true; lines: DraftLine[] } | { ok: false; reason: IntakeFailure };

function priceOf(modelId: string) {
  const model = MODELS.find(({ id }) => id === modelId);
  if (!model) throw new Error(`The intake model ${modelId} has no price in the catalogue`);
  return model;
}

/**
 * USD per million tokens is the same number as millionths of a dollar per token.
 * Cached input is counted at the full price, so the total can only be too high.
 */
function costOf(usage: Anthropic.Usage, modelId: string): number {
  const { inputPrice, outputPrice } = priceOf(modelId);
  const input = usage.input_tokens + (usage.cache_read_input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0);
  return Math.ceil(input * inputPrice + usage.output_tokens * outputPrice);
}

/** The most one call can cost with either model: a token is never shorter than one byte. */
export function worstCaseCost(message: string): number {
  const prices = [MODEL_ID, GATEWAY_MODEL_ID].map(priceOf);
  const inputPrice = Math.max(...prices.map((price) => price.inputPrice));
  const outputPrice = Math.max(...prices.map((price) => price.outputPrice));
  const schema = JSON.stringify(zodOutputFormat(intakeSchema(MODELS.map(({ id }) => id) as [string, ...string[]])));
  const inputBytes = Buffer.byteLength(SYSTEM_PROMPT + schema + message) + 1_000;
  return Math.ceil(inputBytes * inputPrice + MAX_OUTPUT_TOKENS * outputPrice);
}

export interface Access {
  apiKey: string;
  /** Left out when calling Anthropic directly. */
  baseURL?: string;
  model: string;
  /** The same model in our price list. */
  pricedAs: string;
}

/**
 * An Anthropic key wins if there is one. Without it, a deployment on Vercel can use the
 * short-lived token Vercel sends with each request to call a small model through its
 * AI Gateway, so there is no key to store or leak.
 */
export function chooseAccess(anthropicKey: string | undefined, vercelToken: string | undefined): Access | undefined {
  if (anthropicKey) return { apiKey: anthropicKey, model: MODEL_ID, pricedAs: MODEL_ID };
  if (vercelToken) {
    return {
      apiKey: vercelToken,
      baseURL: GATEWAY_URL,
      model: `mistral/${GATEWAY_MODEL_ID}`,
      pricedAs: GATEWAY_MODEL_ID,
    };
  }
  return undefined;
}

/** Undefined when there is no way to pay for a call, which switches the feature off. */
export function modelFromEnvironment(requestToken?: string | null): AskModel | undefined {
  const access = chooseAccess(process.env.ANTHROPIC_API_KEY, requestToken || process.env.VERCEL_OIDC_TOKEN);
  if (!access) return undefined;
  const { model, pricedAs, ...connection } = access;
  // No retries: each one could be billed, and only one call was set aside.
  const client = new Anthropic({ ...connection, maxRetries: 0, timeout: TIMEOUT_MS });
  return async (message) => {
    const response = await client.messages.create({
      model,
      max_tokens: MAX_OUTPUT_TOKENS,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: message }],
      output_config: {
        effort: "low",
        format: zodOutputFormat(intakeSchema(MODELS.map(({ id }) => id) as [string, ...string[]])),
      },
    });
    const complete = response.stop_reason === "end_turn";
    const text = response.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("");
    return { text: complete ? text : "", costMicroUsd: costOf(response.usage, pricedAs) };
  };
}

/** The provider's own error type tells a missing credit from a wrong request. Never the visitor's text. */
function describeFailure(error: unknown): string {
  if (error instanceof Anthropic.APIError) return `${error.name} ${error.status ?? ""} ${error.type ?? ""}`.trim();
  return error instanceof Error ? error.name : "unknown error";
}

/**
 * Description in, form lines out. Every way this can go wrong ends in a reason the
 * form can explain, and the form itself keeps working.
 */
export async function fillFromDescription(
  description: string,
  visitor: string,
  { database, ask, now }: { database: Database | undefined; ask: AskModel | undefined; now: Date },
): Promise<IntakeResult> {
  // Without the database there is no way to hold the spending cap, so do not spend.
  if (!database || !ask) return { ok: false, reason: "off" };
  for (const limit of [LIMITS.intakeBurst, LIMITS.intakeDaily]) {
    if (!(await takeSlot(database, limit, visitor, now))) return { ok: false, reason: "too-many" };
  }

  const message = wrapDescription(description);
  const reserved = worstCaseCost(message);
  if (!(await reserveSpend(database, reserved, now))) return { ok: false, reason: "cap-reached" };

  let reply: Reply;
  try {
    reply = await ask(message);
  } catch (error) {
    // Keep the money set aside: a call that timed out may still be billed.
    console.error("Intake call failed:", describeFailure(error));
    return { ok: false, reason: "failed" };
  }
  await settleSpend(database, reserved, reply.costMicroUsd, now);

  const reading = readIntake(reply.text, description, MODELS);
  if (reading.ok) return reading;
  return { ok: false, reason: reading.reason === "invalid" ? "failed" : "nothing-found" };
}
