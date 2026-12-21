import { describe, expect, it } from "vitest";
import type { Model } from "../domain/model";
import type { WorkloadLine } from "../domain/workload";
import { baselineCost, UnknownModelError } from "./baseline";

// Made-up prices: the tests check the arithmetic, not any provider's price list.
const big: Model = {
  id: "test-big",
  provider: "Test",
  name: "Big",
  size: "flagship",
  inputPrice: 10,
  outputPrice: 30,
  source: "https://example.com/pricing",
  checkedOn: "2026-12-21",
};
const small: Model = { ...big, id: "test-small", name: "Small", size: "small", inputPrice: 1, outputPrice: 2 };

const chat: WorkloadLine = {
  id: "chat",
  label: "Support bot",
  modelId: "test-big",
  requestsPerMonth: 40_000,
  inputTokens: 2_000,
  outputTokens: 500,
  taskType: "chat",
  quality: "good-enough",
  repeatedPrefixShare: 0.6,
  batchableShare: 0,
};

describe("baselineCost", () => {
  it("prices input and output tokens separately", () => {
    // 80M input at $10 = $800; 20M output at $30 = $600.
    const report = baselineCost([chat], [big]);
    expect(report.lines[0].inputCost).toBeCloseTo(800);
    expect(report.lines[0].outputCost).toBeCloseTo(600);
    expect(report.monthlyTotal).toBeCloseTo(1_400);
  });

  it("adds up lines that use different models", () => {
    const tagging = { ...chat, id: "tag", modelId: "test-small", requestsPerMonth: 200_000, inputTokens: 500, outputTokens: 10 };
    // 100M input at $1 = $100; 2M output at $2 = $4.
    expect(baselineCost([chat, tagging], [big, small]).monthlyTotal).toBeCloseTo(1_504);
  });

  it("refuses to price a model that is not in the catalogue", () => {
    expect(() => baselineCost([{ ...chat, modelId: "missing" }], [big])).toThrow(UnknownModelError);
  });
});
