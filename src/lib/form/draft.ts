import type { QualityRequirement, TaskType, WorkloadLine } from "../domain/workload";
import { formatCount, parseCount, parsePercent, shareToPercent } from "./numbers";

/**
 * A line as the form holds it. Numbers stay as the text the person typed, so a
 * cleared field stays empty instead of snapping to 0.
 */
export interface DraftLine {
  id: string;
  label: string;
  modelId: string;
  taskType: TaskType | "";
  requestsPerMonth: string;
  inputTokens: string;
  outputTokens: string;
  quality: QualityRequirement;
  repeatedPrefixPercent: string;
  batchablePercent: string;
  /** Fields filled in by the plain-English intake that the person did not state. */
  guessed?: readonly DraftField[];
}

export type DraftField = Exclude<keyof DraftLine, "id" | "guessed">;
export type Draft = readonly DraftLine[];

export const MAX_LINES = 20;

export function createLine(id: string): DraftLine {
  return {
    id,
    label: "",
    modelId: "",
    taskType: "",
    requestsPerMonth: "",
    inputTokens: "",
    outputTokens: "",
    quality: "good-enough",
    repeatedPrefixPercent: "0",
    batchablePercent: "0",
  };
}

/** What a first-time visitor sees. The id is fixed so server and browser agree. */
export const EMPTY_DRAFT: Draft = [createLine("line-1")];

/** True when there is nothing to lose by replacing the draft. */
export function isUntouched(draft: Draft): boolean {
  return JSON.stringify(draft) === JSON.stringify(EMPTY_DRAFT);
}

export function nextLineId(draft: Draft): string {
  const numbers = draft.map((line) => Number(/^line-(\d+)$/.exec(line.id)?.[1] ?? 0));
  return `line-${Math.max(0, ...numbers) + 1}`;
}

export function addLine(draft: Draft): Draft {
  return draft.length >= MAX_LINES ? draft : [...draft, createLine(nextLineId(draft))];
}

/** Puts the copy right after the original, where the person is looking. */
export function duplicateLine(draft: Draft, id: string): Draft {
  const index = draft.findIndex((line) => line.id === id);
  if (index === -1 || draft.length >= MAX_LINES) return draft;
  const original = draft[index];
  const label = original.label.trim();
  const copy = {
    ...original,
    id: nextLineId(draft),
    label: label && `${label} copy`.slice(0, 80),
  };
  return draft.toSpliced(index + 1, 0, copy);
}

/** The form always keeps at least one line. */
export function removeLine(draft: Draft, id: string): Draft {
  return draft.length <= 1 ? draft : draft.filter((line) => line.id !== id);
}

/** Editing a field makes it the person's own answer, so it stops being a guess. */
export function updateLine(draft: Draft, id: string, change: Partial<DraftLine>): Draft {
  return draft.map((line) => {
    if (line.id !== id) return line;
    const next = { ...line, ...change };
    return line.guessed ? { ...next, guessed: line.guessed.filter((field) => !(field in change)) } : next;
  });
}

/** Fills the form from checked data, such as the example workload. */
export function lineToDraft(line: WorkloadLine): DraftLine {
  return {
    id: line.id,
    label: line.label,
    modelId: line.modelId,
    taskType: line.taskType,
    requestsPerMonth: formatCount(line.requestsPerMonth),
    inputTokens: formatCount(line.inputTokens),
    outputTokens: formatCount(line.outputTokens),
    quality: line.quality,
    repeatedPrefixPercent: shareToPercent(line.repeatedPrefixShare),
    batchablePercent: shareToPercent(line.batchableShare),
  };
}

function tidyCount(text: string): string {
  const value = parseCount(text);
  return value === null ? text : formatCount(value);
}

function tidyPercent(text: string): string {
  const value = parsePercent(text);
  return value === null ? text : shareToPercent(value);
}

/**
 * Rewrites numbers the way we understood them, so "40k" becomes "40,000" and the
 * person can check it. Text we cannot read is left alone. Returns the same draft
 * when nothing changed.
 */
export function tidyDraft(draft: Draft): Draft {
  let changed = false;
  const tidied = draft.map((line) => {
    const next = {
      ...line,
      requestsPerMonth: tidyCount(line.requestsPerMonth),
      inputTokens: tidyCount(line.inputTokens),
      outputTokens: tidyCount(line.outputTokens),
      repeatedPrefixPercent: tidyPercent(line.repeatedPrefixPercent),
      batchablePercent: tidyPercent(line.batchablePercent),
    };
    const same = (Object.keys(next) as (keyof DraftLine)[]).every((key) => next[key] === line[key]);
    if (same) return line;
    changed = true;
    return next;
  });
  return changed ? tidied : draft;
}
