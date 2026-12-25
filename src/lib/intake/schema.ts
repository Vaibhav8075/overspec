import { z } from "zod";
import { QUALITY_REQUIREMENTS, TASK_TYPES } from "../domain/workload";

export const MAX_DESCRIPTION = 2_000;
export const MAX_JOBS = 8;

export const PERIODS = ["hour", "day", "week", "month", "not said"] as const;
export type Period = (typeof PERIODS)[number];

const stated = z.boolean();
const count = z.object({ value: z.number().nullable(), stated });
const percent = z.object({ value: z.number(), stated });

/**
 * What the model must return. Every field says whether the person stated it, so the
 * form can mark the rest as our guess. The ranges are checked afterwards in code,
 * because structured output guarantees the shape and not that a number makes sense.
 */
export function intakeSchema(modelIds: readonly [string, ...string[]]) {
  return z.object({
    jobs: z.array(
      z.object({
        name: z.string(),
        model: z.object({ value: z.enum(modelIds).nullable(), stated }),
        kindOfWork: z.object({ value: z.enum(TASK_TYPES), stated }),
        volume: count.omit({ value: true }).extend({
          amount: z.number().nullable(),
          per: z.enum(PERIODS),
          callsEach: z.number(),
          quote: z.string(),
        }),
        inputTokens: count,
        outputTokens: count,
        quality: z.object({ value: z.enum(QUALITY_REQUIREMENTS), stated }),
        repeatedInput: percent.extend({ quote: z.string() }),
        canWaitPercent: percent,
      }),
    ),
  });
}

export type IntakeOutput = z.infer<ReturnType<typeof intakeSchema>>;
