import { z } from "zod";
import { QUALITY_REQUIREMENTS, TASK_TYPES } from "../domain/workload";
import { MAX_LINES, type Draft } from "./draft";

/** Change the version when the saved shape changes. Older saves are then ignored. */
export const DRAFT_KEY = "overspec:workload-draft:v1";

const text = z.string().max(200);

const savedDraftSchema = z
  .array(
    z.object({
      id: z.string().min(1).max(200),
      label: text,
      modelId: text,
      taskType: z.enum([...TASK_TYPES, ""]),
      requestsPerMonth: text,
      inputTokens: text,
      outputTokens: text,
      quality: z.enum(QUALITY_REQUIREMENTS),
      repeatedPrefixPercent: text,
      batchablePercent: text,
    }),
  )
  .min(1)
  .max(MAX_LINES)
  .refine((lines) => new Set(lines.map((line) => line.id)).size === lines.length);

export function serialiseDraft(draft: Draft): string {
  return JSON.stringify(draft);
}

/** Reads a saved draft. Returns null for anything missing, corrupt or out of date. */
export function restoreDraft(saved: string | null): Draft | null {
  if (!saved) return null;
  try {
    return savedDraftSchema.safeParse(JSON.parse(saved)).data ?? null;
  } catch {
    return null;
  }
}
