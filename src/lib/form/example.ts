import type { Workload } from "../domain/workload";

/** A made-up workload for people who want to see a result before typing. */
export const EXAMPLE_WORKLOAD: Workload = [
  {
    id: "line-1",
    label: "Support chat",
    modelId: "claude-opus-5-6",
    requestsPerMonth: 40_000,
    inputTokens: 3_000,
    outputTokens: 400,
    taskType: "chat",
    quality: "good-enough",
    repeatedPrefixShare: 0.6,
    batchableShare: 0,
  },
  {
    id: "line-2",
    label: "Nightly ticket tagging",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 200_000,
    inputTokens: 1_000,
    outputTokens: 50,
    taskType: "classification",
    quality: "cheapest",
    repeatedPrefixShare: 0.4,
    batchableShare: 1,
  },
];
