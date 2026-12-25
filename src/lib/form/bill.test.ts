import { describe, expect, it } from "vitest";
import { MODELS } from "../catalogue/models";
import { buildBill, priceSources } from "./bill";
import { EXAMPLE_WORKLOAD } from "./example";
import { groupModels } from "./model-groups";

describe("buildBill", () => {
  it("adds up to its lines and lists each provider once", () => {
    const twice = [...EXAMPLE_WORKLOAD, { ...EXAMPLE_WORKLOAD[0], id: "line-3" }];
    const bill = buildBill(twice, MODELS);
    expect(bill.lines.map((line) => line.label)).toEqual(twice.map((line) => line.label));
    expect(bill.lines.reduce((sum, line) => sum + line.total, 0)).toBeCloseTo(bill.monthlyTotal);
    expect(bill.sources.map((source) => source.provider)).toEqual(["Anthropic", "OpenAI"]);
  });
});

describe("groupModels", () => {
  it("keeps every model, under one group per provider", () => {
    const groups = groupModels(MODELS);
    expect(groups.flatMap((group) => group.models)).toHaveLength(MODELS.length);
    expect(groups.map((group) => group.provider)).toEqual(
      priceSources(MODELS).map((source) => source.provider),
    );
  });

  it("marks older models and lists them last", () => {
    const anthropic = groupModels(MODELS).find((group) => group.provider === "Anthropic")!;
    const older = anthropic.models.map((model) => model.name.endsWith("(older)"));
    expect(older).toEqual([...older].sort((a, b) => Number(a) - Number(b)));
    expect(older).toContain(true);
  });
});
