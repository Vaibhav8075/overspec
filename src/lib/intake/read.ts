import type { Model } from "../domain/model";
import { workloadLineSchema } from "../domain/workload";
import { createLine, type DraftField, type DraftLine } from "../form/draft";
import { formatCount } from "../form/numbers";
import { intakeSchema, MAX_JOBS, type IntakeOutput, type Period } from "./schema";

export type IntakeReading =
  | { ok: true; lines: DraftLine[] }
  | { ok: false; reason: "invalid" | "nothing-found" };

const SCALE: Record<string, number> = { k: 1e3, thousand: 1e3, lakh: 1e5, m: 1e6, mn: 1e6, million: 1e6, b: 1e9, bn: 1e9, billion: 1e9 };

/** Every number written in the text, with "40k" and "1.2 million" spelled out. */
export function numbersIn(text: string): Set<number> {
  const pattern = /(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|lakh|mn|million|m|bn|billion|b)?(?![a-z])/gi;
  const found = new Set<number>();
  for (const [, digits, scale] of text.matchAll(pattern)) {
    const value = Number(digits.replaceAll(",", ""));
    found.add(Math.round(value * (scale ? SCALE[scale.toLowerCase()] : 1) * 100) / 100);
  }
  return found;
}

const squash = (text: string) => text.toLowerCase().replaceAll(/[^a-z0-9.]/g, "");

/** People write "Sonnet 5.6" for "Claude Sonnet 5.6", so the brand in front is optional. */
const shortName = (name: string) => squash(name.replace(/^(claude|gemini) (?=\D)/i, ""));

/** How many of each period fit in a month of 30 days. */
const PER_MONTH: Record<Period, number> = { hour: 720, day: 30, week: 30 / 7, month: 1, "not said": 1 };

/** "A nightly job that tags 200k tickets" says when it runs, not that the 200k is per night. */
const NAMES_A_SCHEDULE = /\b(nightly|daily|weekly|hourly)\s+(job|run|batch|task|cron|pipeline|process|script|report)/i;
const NAMES_A_RATE = /\b(per|an?|each|every)\s+(\w+\s+)?(hour|day|night|week|run)\b|\/\s*(hr|hour|day|night|week)\b/i;

/**
 * Works out calls a month from what the person wrote. The model reports the amount
 * and the period and never multiplies. Where the period is unclear we take the smaller
 * reading, since a bill that is 30 times too big would promise savings that are not there.
 */
export function callsPerMonth({ amount, per, callsEach, quote }: IntakeOutput["jobs"][number]["volume"]): number | null {
  if (amount === null) return null;
  const unclear = NAMES_A_SCHEDULE.test(quote) && !NAMES_A_RATE.test(quote);
  return amount * (unclear ? 1 : PER_MONTH[per]) * Math.max(1, callsEach);
}

/** A whole number inside the range the form accepts, or nothing. */
function asCount(value: number | null, field: "requestsPerMonth" | "inputTokens" | "outputTokens"): string {
  if (value === null) return "";
  const parsed = workloadLineSchema.shape[field].safeParse(Math.round(value));
  return parsed.success ? formatCount(parsed.data) : "";
}

const asPercent = (value: number) => String(Math.round(Math.min(100, Math.max(0, value))));

/**
 * Turns the reply into form lines, trusting as little of it as possible. The shape is
 * checked against the schema, out-of-range numbers are left blank for the person to
 * fill in, and a number or model only counts as stated if it is really in the text.
 */
export function readIntake(
  reply: string,
  description: string,
  models: readonly Pick<Model, "id" | "name">[],
): IntakeReading {
  const ids = models.map((model) => model.id) as [string, ...string[]];
  let output: IntakeOutput;
  try {
    output = intakeSchema(ids).parse(JSON.parse(reply));
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (output.jobs.length === 0) return { ok: false, reason: "nothing-found" };

  const written = numbersIn(description);
  const text = squash(description);
  const names = new Map(models.map((model) => [model.id, shortName(model.name)]));

  const lines = output.jobs.slice(0, MAX_JOBS).map((job, index): DraftLine => {
    const modelNamed = job.model.value !== null && text.includes(names.get(job.model.value) ?? "?");
    const isWritten = (field: { value: number | null; stated: boolean }) =>
      field.stated && field.value !== null && written.has(field.value);

    const monthly = callsPerMonth(job.volume);
    // An invented prefix would invent a caching saving, so it needs words to back it up.
    const quote = squash(job.repeatedInput.quote);
    const repeats = isWritten(job.repeatedInput) || (quote.length > 3 && text.includes(quote));

    const line = {
      ...createLine(`line-${index + 1}`),
      label: job.name.trim().slice(0, 80),
      modelId: job.model.value ?? "",
      taskType: job.kindOfWork.value,
      requestsPerMonth: asCount(monthly, "requestsPerMonth"),
      inputTokens: asCount(job.inputTokens.value, "inputTokens"),
      outputTokens: asCount(job.outputTokens.value, "outputTokens"),
      quality: job.quality.value,
      repeatedPrefixPercent: asPercent(repeats ? job.repeatedInput.value : 0),
      batchablePercent: asPercent(job.canWaitPercent.value),
    };
    const known: Partial<Record<DraftField, boolean>> = {
      modelId: job.model.stated && modelNamed,
      taskType: job.kindOfWork.stated,
      // Anything we converted or multiplied is our figure, even if it happens to appear in the text.
      requestsPerMonth: job.volume.stated && job.volume.per === "month" && monthly === job.volume.amount && written.has(monthly ?? NaN),
      inputTokens: isWritten(job.inputTokens),
      outputTokens: isWritten(job.outputTokens),
      quality: job.quality.stated,
      repeatedPrefixPercent: isWritten(job.repeatedInput),
      batchablePercent: isWritten(job.canWaitPercent),
    };
    // A blank field is not a guess: the form will ask for it.
    const guessed = (Object.keys(known) as DraftField[]).filter((field) => !known[field] && line[field] !== "");
    return { ...line, guessed };
  });
  return { ok: true, lines };
}
