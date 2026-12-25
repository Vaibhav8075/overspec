import type { TaskType } from "./workload";

/** Best first. A model with no placement for a task is not good enough to recommend for it. */
export const QUALITY_TIERS = ["frontier", "strong", "basic"] as const;
export type QualityTier = (typeof QUALITY_TIERS)[number];

/** Why a model sits in a tier for one task type. */
export interface TierPlacement {
  tier: QualityTier;
  /** The evidence in words, e.g. "Terminal-Bench 4.1: 53.5% at medium effort". */
  evidence: string;
  source: string;
  /** Set when the placement needed judgement beyond the published score. */
  judgement?: string;
}

/** Placements by model id, then by task type. */
export type TierTable = Readonly<Record<string, Partial<Record<TaskType, TierPlacement>>>>;
