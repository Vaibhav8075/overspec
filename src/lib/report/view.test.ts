import { describe, expect, it } from "vitest";
import { MODELS } from "../catalogue/models";
import { MODEL_TIERS } from "../catalogue/tiers";
import { EXAMPLE_WORKLOAD } from "../form/example";
import { buildReportView, reportViewSchema } from "./view";

describe("buildReportView", () => {
  const view = buildReportView(EXAMPLE_WORKLOAD, MODELS, MODEL_TIERS);
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

  it("adds up to its lines and to its levers", () => {
    expect(sum(view.lines.map((line) => line.currentCost))).toBeCloseTo(view.currentMonthly);
    expect(sum(view.lines.map((line) => line.optimisedCost))).toBeCloseTo(view.optimisedMonthly);
    expect(sum(Object.values(view.savings))).toBeCloseTo(view.currentMonthly - view.optimisedMonthly);
  });

  it("names the source of every model it shows, once per provider", () => {
    const shown = new Set(view.lines.flatMap((line) => line.options.map((option) => option.provider)));
    const named = view.sources.map((source) => source.provider);
    expect(named).toEqual(expect.arrayContaining([...shown, "OpenAI", "Anthropic"]));
    expect(new Set(named).size).toBe(named.length);
  });

  it("compares up to three models and marks at most one as the pick", () => {
    for (const line of view.lines) {
      expect(line.options.length).toBeGreaterThan(0);
      expect(line.options.length).toBeLessThanOrEqual(3);
      expect(line.options.filter((option) => option.isPick).length).toBeLessThanOrEqual(1);
    }
  });

  it("survives being stored as JSON and read back", () => {
    expect(reportViewSchema.parse(JSON.parse(JSON.stringify(view)))).toEqual(view);
  });
});
