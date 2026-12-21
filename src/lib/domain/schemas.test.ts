import { describe, expect, it } from "vitest";
import { modelSchema } from "./model";
import { workloadSchema } from "./workload";

const line = {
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

describe("workloadSchema", () => {
  it("accepts a complete line", () => {
    expect(workloadSchema.safeParse([line]).success).toBe(true);
  });

  it.each([
    ["a share written as a percentage", { batchableShare: 60 }],
    ["a negative token count", { inputTokens: -1 }],
    ["a task type outside the list", { taskType: "poetry" }],
    ["zero requests", { requestsPerMonth: 0 }],
  ])("rejects %s", (_name, change) => {
    expect(workloadSchema.safeParse([{ ...line, ...change }]).success).toBe(false);
  });

  it("rejects an empty workload", () => {
    expect(workloadSchema.safeParse([]).success).toBe(false);
  });
});

describe("modelSchema", () => {
  const model = {
    id: "m",
    provider: "Test",
    name: "M",
    size: "small",
    inputPrice: 1,
    outputPrice: 2,
    source: "https://example.com/pricing",
    checkedOn: "2026-12-21",
  };

  it("rejects a price without an official source link", () => {
    expect(modelSchema.safeParse(model).success).toBe(true);
    expect(modelSchema.safeParse({ ...model, source: "" }).success).toBe(false);
    expect(modelSchema.safeParse({ ...model, checkedOn: undefined }).success).toBe(false);
  });
});
