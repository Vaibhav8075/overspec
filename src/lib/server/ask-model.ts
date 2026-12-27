import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { MODELS } from "../catalogue/models";
import { buildSystemPrompt } from "../intake/prompt";
import { intakeSchema } from "../intake/schema";

/**
 * Two small models can read a description. Claude is the one the prompt was tuned on.
 * Gemini is there because Google gives a key without a payment card.
 */
const CLAUDE = "claude-haiku-5-5";
const GEMINI = "gemini-3.5-flash-lite";
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const MAX_OUTPUT_TOKENS = 4_000;
const TIMEOUT_MS = 20_000;

const SYSTEM_PROMPT = buildSystemPrompt(MODELS);
const FORMAT = zodOutputFormat(intakeSchema(MODELS.map(({ id }) => id) as [string, ...string[]]));

export interface Reply {
  text: string;
  costMicroUsd: number;
}

/** Sends the prompt and returns the raw reply. Tests pass in their own. */
export type AskModel = (message: string) => Promise<Reply>;

/** Which company reads a description, so the page can say so. */
export type Reader = "Anthropic" | "Google";

export interface Keys {
  ANTHROPIC_API_KEY?: string;
  GEMINI_API_KEY?: string;
}

export function readerFor(keys: Keys): Reader | undefined {
  if (keys.ANTHROPIC_API_KEY) return "Anthropic";
  return keys.GEMINI_API_KEY ? "Google" : undefined;
}

function priceOf(modelId: string) {
  const model = MODELS.find(({ id }) => id === modelId);
  if (!model) throw new Error(`The intake model ${modelId} has no price in the catalogue`);
  return model;
}

/** USD per million tokens is the same number as millionths of a dollar per token. */
function costOf(modelId: string, inputTokens: number, outputTokens: number): number {
  const { inputPrice, outputPrice } = priceOf(modelId);
  return Math.ceil(inputTokens * inputPrice + outputTokens * outputPrice);
}

/** The most one call can cost with either model: a token is never shorter than one byte. */
export function worstCaseCost(message: string): number {
  const inputBytes = Buffer.byteLength(SYSTEM_PROMPT + JSON.stringify(FORMAT) + message) + 1_000;
  return Math.max(...[CLAUDE, GEMINI].map((model) => costOf(model, inputBytes, MAX_OUTPUT_TOKENS)));
}

function askClaude(apiKey: string): AskModel {
  // No retries: each one could be billed, and only one call was set aside.
  const client = new Anthropic({ apiKey, maxRetries: 0, timeout: TIMEOUT_MS });
  return async (message) => {
    const response = await client.messages.create({
      model: CLAUDE,
      max_tokens: MAX_OUTPUT_TOKENS,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: message }],
      output_config: { effort: "low", format: FORMAT },
    });
    const complete = response.stop_reason === "end_turn";
    const text = response.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("");
    const { input_tokens, output_tokens } = response.usage;
    return { text: complete ? text : "", costMicroUsd: costOf(CLAUDE, input_tokens, output_tokens) };
  };
}

class ProviderError extends Error {}

/** The parts of Google's reply we read. */
interface Interaction {
  status?: string;
  steps?: { type?: string; content?: { type?: string; text?: string }[] }[];
  usage?: { total_input_tokens?: number; total_output_tokens?: number; total_thought_tokens?: number };
}

function askGemini(apiKey: string): AskModel {
  return async (message) => {
    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        model: GEMINI,
        system_instruction: SYSTEM_PROMPT,
        input: message,
        generation_config: { thinking_level: "low", max_output_tokens: MAX_OUTPUT_TOKENS },
        response_format: { type: "text", mime_type: "application/json", schema: FORMAT.schema },
        store: false,
      }),
    });
    // The status is enough to tell a bad key from a used-up limit. The body could repeat the visitor's text.
    if (!response.ok) throw new ProviderError(`Google answered ${response.status}`);
    const { status, steps = [], usage = {} } = (await response.json()) as Interaction;
    const text = steps
      .filter((step) => step.type === "model_output")
      .flatMap((step) => step.content ?? [])
      .map((part) => (part.type === "text" ? (part.text ?? "") : ""))
      .join("");
    const output = (usage.total_output_tokens ?? 0) + (usage.total_thought_tokens ?? 0);
    return {
      text: status === "completed" ? text : "",
      costMicroUsd: costOf(GEMINI, usage.total_input_tokens ?? 0, output),
    };
  };
}

/** What to log when a call fails. It never holds the visitor's text. */
export function describeFailure(error: unknown): string {
  if (error instanceof ProviderError) return error.message;
  if (error instanceof Anthropic.APIError) return `Anthropic answered ${error.status ?? "nothing"} ${error.type ?? ""}`.trim();
  return error instanceof Error ? error.name : "unknown error";
}

/** Undefined when there is no key, which switches the feature off. An Anthropic key wins if both are set. */
export function modelFor(keys: Keys): AskModel | undefined {
  if (keys.ANTHROPIC_API_KEY) return askClaude(keys.ANTHROPIC_API_KEY);
  return keys.GEMINI_API_KEY ? askGemini(keys.GEMINI_API_KEY) : undefined;
}
