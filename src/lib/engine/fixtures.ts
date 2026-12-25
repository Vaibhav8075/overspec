import type { CachePricing, DeferredPricing, Model } from "../domain/model";
import type { QualityTier, TierPlacement } from "../domain/tier";
import { TASK_TYPES, type TaskType, type WorkloadLine } from "../domain/workload";

// Test data only. The prices are made up and round, so results can be checked by hand.
const SOURCE = "https://example.com/pricing";

export function makeModel(id: string, inputPrice: number, outputPrice: number, extra: Partial<Model> = {}): Model {
  return {
    id,
    provider: "Test",
    name: id,
    size: "flagship",
    inputPrice,
    outputPrice,
    source: SOURCE,
    checkedOn: "2026-12-21",
    ...extra,
  };
}

export function cachePrices(readPrice: number, writePrice: number, minPrefixTokens = 1_000): CachePricing {
  return { readPrice, writePrice, minPrefixTokens, source: SOURCE };
}

export function halfPriceBatch(stacksWithCache: boolean): DeferredPricing {
  return { kind: "batch", multiplier: 0.5, stacksWithCache, source: SOURCE };
}

/** Puts a model in the same tier for every task type. */
export function inTier(tier: QualityTier): Partial<Record<TaskType, TierPlacement>> {
  const placement = { tier, evidence: "Made-up score", source: "https://example.com/benchmark" };
  return Object.fromEntries(TASK_TYPES.map((task) => [task, placement]));
}

/** 1,000M input and 100M output tokens a month, with no repeated prefix and no waiting work. */
export function makeLine(changes: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "line",
    label: "Test line",
    modelId: "big",
    requestsPerMonth: 100_000,
    inputTokens: 10_000,
    outputTokens: 1_000,
    taskType: "chat",
    quality: "good-enough",
    repeatedPrefixShare: 0,
    batchableShare: 0,
    ...changes,
  };
}
