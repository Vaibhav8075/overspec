import { describe, expect, it } from "vitest";
import type { Model } from "../domain/model";
import type { TierTable } from "../domain/tier";
import type { WorkloadLine } from "../domain/workload";
import { analyseWorkload } from "./analyse";
import { UnknownModelError } from "./baseline";
import { cachePrices, halfPriceBatch, inTier, makeLine, makeModel } from "./fixtures";
import { totalSavings } from "./levers";

// List cost of makeLine() (1,000M input, 100M output): big $12,000, mid $2,400, small $1,200.
const big = makeModel("big", 10, 20);
const mid = makeModel("mid", 2, 4, { size: "mid", provider: "Other" });
const small = makeModel("small", 1, 2, { size: "small" });
const TIERS: TierTable = { big: inTier("frontier"), mid: inTier("strong"), small: inTier("basic") };

function analyseOne(line: WorkloadLine, catalogue: Model[], tiers: TierTable = TIERS) {
  const report = analyseWorkload([line], catalogue, tiers);
  return { report, line: report.lines[0] };
}

describe("downgrade", () => {
  it("moves to the cheapest model in an accepted tier", () => {
    const { line } = analyseOne(makeLine(), [big, mid]);
    expect(line.recommendedModel.id).toBe("mid");
    expect(line.savings).toEqual({ downgrade: 9_600, routing: 0, caching: 0, batch: 0 });
    expect(line.optimisedCost).toBeCloseTo(2_400);
  });

  it("only uses the basic tier when the user asks for the cheapest that works", () => {
    expect(analyseOne(makeLine({ quality: "good-enough" }), [big, mid, small]).line.recommendedModel.id).toBe("mid");
    expect(analyseOne(makeLine({ quality: "cheapest" }), [big, mid, small]).line.recommendedModel.id).toBe("small");
  });

  it("never recommends a legacy model or one without a placement for the task", () => {
    const legacy = makeModel("old", 0.1, 0.1, { size: "small", legacy: true });
    const unplaced = makeModel("unknown", 0.1, 0.1, { size: "small" });
    const tiers = { ...TIERS, old: inTier("frontier"), unknown: { code: inTier("frontier").code } };
    const { line } = analyseOne(makeLine(), [big, legacy, unplaced], tiers);
    expect(line.recommendedModel.id).toBe("big");
    expect(line.routing).toBeUndefined();
    expect(line.options.map((option) => option.model.id)).toEqual(["big"]);
  });

  it("compares real cost, so better discounts can beat a lower list price", () => {
    // Everything can wait. cheap-list stays at 1,000 x 2 + 100 x 4 = $2,400.
    // discounted lists at 1,000 x 3 + 100 x 6 = $3,600 but batch halves it to $1,800.
    const cheapList = makeModel("cheap-list", 2, 4);
    const discounted = makeModel("discounted", 3, 6, { deferred: halfPriceBatch(true) });
    const tiers = { ...TIERS, "cheap-list": inTier("strong"), discounted: inTier("strong") };
    const { line } = analyseOne(makeLine({ batchableShare: 1 }), [big, cheapList, discounted], tiers);
    expect(line.recommendedModel.id).toBe("discounted");
    expect(line.savings.downgrade).toBeCloseTo(8_400);
    expect(line.savings.batch).toBeCloseTo(1_800);
  });

  it("shows no negative saving when the better model has a higher list price", () => {
    // Today $12,000. The new model lists at 1,000 x 11 + 100 x 22 = $13,200, then:
    // caching: 500M x (11 - (0.9 x 1 + 0.1 x 11)) = 500 x 9 = $4,500, down to $8,700;
    // batch halves all of it to $4,350.
    // The switch earns nothing, and caching first wins back the extra $1,200: 4,500 - 1,200 = $3,300.
    const dearer = makeModel("dearer", 11, 22, { caching: cachePrices(1, 11), deferred: halfPriceBatch(true) });
    const tiers = { ...TIERS, dearer: inTier("frontier") };
    const { line } = analyseOne(makeLine({ repeatedPrefixShare: 0.5, batchableShare: 1 }), [big, dearer], tiers);
    expect(line.recommendedModel.id).toBe("dearer");
    expect(line.savings.downgrade).toBe(0);
    expect(line.savings.caching).toBeCloseTo(3_300);
    expect(line.savings.batch).toBeCloseTo(4_350);
    expect(totalSavings(line.savings)).toBeCloseTo(12_000 - 4_350);
    expect(line.reason).toContain("higher list price");
  });

  it("stays on the current model when another one costs the same", () => {
    const twin = makeModel("twin", 10, 20);
    const { line } = analyseOne(makeLine(), [twin, big], { ...TIERS, twin: inTier("frontier") });
    expect(line.recommendedModel.id).toBe("big");
    expect(line.options[0].model.id).toBe("big");
  });

  it("does not push a dearer model on a user whose model is below their stated tier", () => {
    const { report, line } = analyseOne(makeLine({ modelId: "small", quality: "frontier" }), [big, small]);
    expect(line.recommendedModel.id).toBe("small");
    expect(report.monthlySavings).toBe(0);
    expect(line.options.map((option) => option.model.id)).toEqual(["big"]);
  });
});

describe("routing", () => {
  it("sends only the assumed easy share to the small model", () => {
    // Chat: 30% of requests move from $12,000 to $1,200, saving 0.3 x 10,800 = $3,240.
    const { line } = analyseOne(makeLine(), [big, small]);
    expect(line.recommendedModel.id).toBe("big");
    expect(line.routing).toEqual({ model: small, share: 0.3 });
    expect(line.savings.routing).toBeCloseTo(3_240);
    expect(line.optimisedCost).toBeCloseTo(8_760);
  });

  it("gives routed requests the small model's own discounts", () => {
    // Caching on small: 500M x (1 - (0.9 x 0.1 + 0.1 x 1)) = $405 for all requests, $121.50 for 30%.
    // Batch then halves 40% of small's $795: $159 for all requests, $47.70 for 30%.
    const discounted = { ...small, caching: cachePrices(0.1, 1), deferred: halfPriceBatch(true) };
    const { line } = analyseOne(makeLine({ repeatedPrefixShare: 0.5, batchableShare: 0.4 }), [big, discounted]);
    expect(line.savings.routing).toBeCloseTo(3_240);
    expect(line.savings.caching).toBeCloseTo(121.5);
    expect(line.savings.batch).toBeCloseTo(47.7);
  });

  it("is skipped when the small model would cost more", () => {
    const dearSmall = { ...small, inputPrice: 20 };
    expect(analyseOne(makeLine(), [big, dearSmall]).line.routing).toBeUndefined();
  });
});

describe("frontier requirement", () => {
  it("never moves or routes a frontier line to a lower tier", () => {
    const { report, line } = analyseOne(makeLine({ quality: "frontier" }), [big, mid, small]);
    expect(line.recommendedModel.id).toBe("big");
    expect(line.routing).toBeUndefined();
    expect(report.monthlySavings).toBe(0);
  });

  it("can still move to a cheaper model inside the frontier tier", () => {
    const rival = makeModel("rival", 5, 10, { provider: "Other" });
    const { line } = analyseOne(makeLine({ quality: "frontier" }), [big, rival], { ...TIERS, rival: inTier("frontier") });
    expect(line.recommendedModel.id).toBe("rival");
    expect(line.savings.downgrade).toBeCloseTo(6_000);
  });
});

describe("levers are not double-counted", () => {
  it("measures caching and batch on the recommended model, not on the one it replaces", () => {
    const bigWithDiscounts = { ...big, caching: cachePrices(1, 12.5), deferred: halfPriceBatch(true) };
    const midWithDiscounts = { ...mid, caching: cachePrices(0.2, 2.5), deferred: halfPriceBatch(true) };
    const input = makeLine({ repeatedPrefixShare: 0.5, batchableShare: 0.4 });
    const { report, line } = analyseOne(input, [bigWithDiscounts, midWithDiscounts]);

    // Downgrade: 12,000 - 2,400 = $9,600.
    expect(line.savings.downgrade).toBeCloseTo(9_600);
    // Caching on mid: 500M x (2 - (0.9 x 0.2 + 0.1 x 2.5)) = $785. On big it would have been $3,925.
    expect(line.savings.caching).toBeCloseTo(785);
    // Batch on what is left: 0.4 x 0.5 x (2,400 - 785) = $323. On big at list price: $2,400.
    expect(line.savings.batch).toBeCloseTo(323);

    // 9,600 + 785 + 323 = $10,708, which is exactly 12,000 - 1,292.
    expect(line.optimisedCost).toBeCloseTo(1_292);
    expect(totalSavings(line.savings)).toBeCloseTo(line.currentCost - line.optimisedCost);
    expect(report.monthlySavings).toBeCloseTo(10_708);
    expect(report.annualSavings).toBeCloseTo(128_496);
  });
});

describe("options", () => {
  it("lists at most three qualifying models, cheapest first, with a trade-off each", () => {
    const more = [makeModel("a", 5, 10), makeModel("b", 4, 8)];
    const tiers = { ...TIERS, a: inTier("frontier"), b: inTier("strong") };
    const { line } = analyseOne(makeLine(), [big, ...more, mid, small], tiers);
    expect(line.options.map((option) => option.model.id)).toEqual(["mid", "b", "a"]);
    expect(line.options.map((option) => option.monthlyCost)).toEqual([2_400, 4_800, 6_000]);
    expect(line.options[0].tradeOff).toBe(
      "Strong tier, below big (frontier); $9,600 a month less than big with the same discounts applied; means moving from Test to Other.",
    );
  });
});

describe("workload report", () => {
  it("says so when a line is already efficient", () => {
    const { report, line } = analyseOne(makeLine({ modelId: "small", quality: "cheapest" }), [big, mid, small]);
    expect(line.recommendedModel.id).toBe("small");
    expect(report.monthlySavings).toBe(0);
    expect(report.verdict).toBe("efficient");
    expect(line.reason).toMatch(/^Keep small: /);
  });

  it("keeps the committed discount out of the headline savings", () => {
    // 20% of the optimised $2,400 is $480, on top of the $9,600 headline.
    const { report } = analyseOne(makeLine(), [big, mid]);
    expect(report.committed.extraMonthlySavings).toBeCloseTo(480);
    expect(report.committed.monthlyCost).toBeCloseTo(1_920);
    expect(report.monthlySavings).toBeCloseTo(9_600);
    expect(report.optimisedMonthly).toBeCloseTo(2_400);
  });

  it("adds up the lines", () => {
    const lines = [makeLine(), makeLine({ id: "second", requestsPerMonth: 50_000 })];
    const report = analyseWorkload(lines, [big, mid], TIERS);
    expect(report.currentMonthly).toBeCloseTo(18_000);
    expect(report.savings.downgrade).toBeCloseTo(14_400);
  });

  it.each([
    // Moving big to mid saves $0.096 per request.
    [500, "efficient"], // $48
    [521, "moderate"], // $50.02
    [10_416, "moderate"], // $999.94
    [10_417, "large"], // $1,000.03
  ])("with %i requests a month the verdict is %s", (requestsPerMonth, verdict) => {
    expect(analyseOne(makeLine({ requestsPerMonth }), [big, mid]).report.verdict).toBe(verdict);
  });

  it("handles a line with no tokens", () => {
    const { report } = analyseOne(makeLine({ inputTokens: 0, outputTokens: 0 }), [big, mid, small]);
    expect(report.currentMonthly).toBe(0);
    expect(report.monthlySavings).toBe(0);
    expect(report.verdict).toBe("efficient");
  });

  it("refuses to price a model that is not in the catalogue", () => {
    expect(() => analyseOne(makeLine({ modelId: "missing" }), [big])).toThrow(UnknownModelError);
  });
});
