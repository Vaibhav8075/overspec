import { z } from "zod";

export const TASK_TYPES = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;

export const QUALITY_REQUIREMENTS = ["frontier", "good-enough", "cheapest"] as const;

const share = z.number().min(0).max(1);
const tokens = z.number().int().min(0).max(10_000_000);

/** One line of a workload: a single model doing a single kind of job. */
export const workloadLineSchema = z.object({
  id: z.string().min(1),
  label: z.string().trim().min(1).max(80),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().min(1).max(10_000_000_000),
  inputTokens: tokens,
  outputTokens: tokens,
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_REQUIREMENTS),
  /** Share of each request's input that repeats between requests, 0 to 1. */
  repeatedPrefixShare: share,
  /** Share of requests that can wait up to 24 hours, 0 to 1. */
  batchableShare: share,
});

export const workloadSchema = z.array(workloadLineSchema).min(1).max(20);

export type TaskType = (typeof TASK_TYPES)[number];
export type QualityRequirement = (typeof QUALITY_REQUIREMENTS)[number];
export type WorkloadLine = z.infer<typeof workloadLineSchema>;
export type Workload = z.infer<typeof workloadSchema>;
