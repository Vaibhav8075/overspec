import { workloadSchema, type Workload } from "../domain/workload";
import type { Draft, DraftField, DraftLine } from "./draft";
import { parseCount, parsePercent } from "./numbers";

export interface FieldError {
  lineId: string;
  field: DraftField;
  message: string;
}

export type DraftResult =
  | { ok: true; workload: Workload }
  | { ok: false; errors: FieldError[] };

/** The order fields appear on screen, so "first error" means the topmost one. */
const FIELD_ORDER: readonly DraftField[] = [
  "label",
  "modelId",
  "taskType",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "quality",
  "repeatedPrefixPercent",
  "batchablePercent",
];

/** Schema fields that go by another name in the form. */
const RENAMED: Record<string, DraftField> = {
  repeatedPrefixShare: "repeatedPrefixPercent",
  batchableShare: "batchablePercent",
};

const COUNT_FORMAT = "Use a whole number, such as 40,000 or 40k.";

const MESSAGES: Record<DraftField, { empty: string; unreadable?: string; outOfRange?: string }> = {
  label: { empty: "Use a name of up to 80 characters." },
  modelId: { empty: "Choose the model this job runs on." },
  taskType: { empty: "Choose the closest kind of work." },
  requestsPerMonth: {
    empty: "Enter how many requests this job makes in a month.",
    unreadable: COUNT_FORMAT,
    outOfRange: "Enter a number from 1 to 10 billion.",
  },
  inputTokens: {
    empty: "Enter the average input tokens. A rough guess is fine.",
    unreadable: COUNT_FORMAT,
    outOfRange: "Enter a number up to 10 million.",
  },
  outputTokens: {
    empty: "Enter the average output tokens. A rough guess is fine.",
    unreadable: COUNT_FORMAT,
    outOfRange: "Enter a number up to 10 million.",
  },
  quality: { empty: "Choose how good the answers need to be." },
  repeatedPrefixPercent: { empty: "Enter a percentage from 0 to 100. Use 0 if none of it repeats." },
  batchablePercent: { empty: "Enter a percentage from 0 to 100. Use 0 if nothing can wait." },
};

function messageFor(line: DraftLine, field: DraftField, code: string): string {
  const { empty, unreadable = empty, outOfRange = empty } = MESSAGES[field];
  if (line[field].trim() === "") return empty;
  return code === "too_small" || code === "too_big" ? outOfRange : unreadable;
}

function toCandidate(line: DraftLine, index: number) {
  return {
    id: line.id,
    label: line.label.trim() || `Job ${index + 1}`,
    modelId: line.modelId,
    requestsPerMonth: parseCount(line.requestsPerMonth),
    inputTokens: parseCount(line.inputTokens),
    outputTokens: parseCount(line.outputTokens),
    taskType: line.taskType,
    quality: line.quality,
    repeatedPrefixShare: parsePercent(line.repeatedPrefixPercent),
    batchableShare: parsePercent(line.batchablePercent),
  };
}

export const MODEL_GONE = "This model is no longer in our price list. Choose another.";

/** Turns form text into a checked workload, or says what to fix and where. */
export function draftToWorkload(draft: Draft, knownModelIds: ReadonlySet<string>): DraftResult {
  const parsed = workloadSchema.safeParse(draft.map(toCandidate));
  const errors: FieldError[] = [];

  for (const issue of parsed.error?.issues ?? []) {
    const [index, key] = issue.path;
    const line = typeof index === "number" ? draft[index] : undefined;
    if (!line || typeof key !== "string") continue;
    const field = RENAMED[key] ?? (key as DraftField);
    errors.push({ lineId: line.id, field, message: messageFor(line, field, issue.code) });
  }
  for (const line of draft) {
    if (line.modelId && !knownModelIds.has(line.modelId)) {
      errors.push({ lineId: line.id, field: "modelId", message: MODEL_GONE });
    }
  }

  if (parsed.success && errors.length === 0) return { ok: true, workload: parsed.data };

  const lineOrder = new Map(draft.map((line, index) => [line.id, index]));
  errors.sort(
    (a, b) =>
      (lineOrder.get(a.lineId) ?? 0) - (lineOrder.get(b.lineId) ?? 0) ||
      FIELD_ORDER.indexOf(a.field) - FIELD_ORDER.indexOf(b.field),
  );
  return { ok: false, errors };
}
