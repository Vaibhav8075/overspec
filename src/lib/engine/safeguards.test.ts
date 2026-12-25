import { describe, expect, it } from "vitest";
import { analyseWorkload } from "./analyse";
import { lineCost } from "./baseline";
import { billLine } from "./billing";
import { cachePrices, inTier, makeLine, makeModel } from "./fixtures";

describe("long prompts", () => {
  // Above 100,000 input tokens this model costs 5x, like Claude Haiku 5.5.
  const longPrompt = { aboveTokens: 100_000, inputMultiplier: 5, outputMultiplier: 5 };
  const small = makeModel("small", 1, 2, { size: "small", longPrompt, caching: cachePrices(0.1, 1) });
  const long = { requestsPerMonth: 1_000, inputTokens: 200_000, outputTokens: 1_000 };

  it("bills the whole request at the higher rate", () => {
    // 200M input at $5 = $1,000; 1M output at $10 = $10.
    expect(lineCost(makeLine(long), small).total).toBeCloseTo(1_010);
  });

  it("keeps the normal price at the threshold itself", () => {
    // 100M input at $1 = $100; 1M output at $2 = $2.
    expect(lineCost(makeLine({ ...long, inputTokens: 100_000 }), small).total).toBeCloseTo(102);
  });

  it("raises cached prices too", () => {
    // Whole input repeated: average cached price is 0.9 * 0.5 + 0.1 * 5 = $0.95 instead of $5.
    // 200M * (5 - 0.95) = $810.
    expect(billLine(makeLine({ ...long, repeatedPrefixShare: 1 }), small).cachingSaving).toBeCloseTo(810);
  });

  it("does not recommend a model that is only cheap for short prompts", () => {
    // On "big" the line costs 200M * $3 + 1M * $6 = $606, less than $1,010 on "small".
    const big = makeModel("big", 3, 6);
    const tiers = { big: inTier("strong"), small: inTier("strong") };
    const [line] = analyseWorkload([makeLine(long)], [big, small], tiers).lines;
    expect(line.recommendedModel.id).toBe("big");
    expect(line.currentCost).toBeCloseTo(606);
  });

  it("leaves out models that cannot hold the request", () => {
    const big = makeModel("big", 3, 6);
    const tiny = makeModel("tiny", 0.1, 0.1, { size: "small", contextTokens: 128_000 });
    const tiers = { big: inTier("strong"), tiny: inTier("strong") };
    const [line] = analyseWorkload([makeLine(long)], [big, tiny], tiers).lines;
    expect(line.options.map((option) => option.model.id)).toEqual(["big"]);
    expect(line.routing).toBeUndefined();
  });
});

describe("small savings", () => {
  const big = makeModel("big", 10, 30);
  const cheap = makeModel("cheap", 1, 3, { size: "small" });
  const tiers = { big: inTier("strong"), cheap: inTier("strong") };

  it("does not suggest a new model to save less than $50 a month", () => {
    // 4M input * $10 + 0.4M output * $30 = $52 on "big" and $5.20 on "cheap": saves $46.80.
    const report = analyseWorkload([makeLine({ requestsPerMonth: 400 })], [big, cheap], tiers);
    expect(report.lines[0].recommendedModel.id).toBe("big");
    expect(report.lines[0].routing).toBeUndefined();
    expect(report.monthlySavings).toBe(0);
    expect(report.verdict).toBe("efficient");
  });

  it("suggests it once the saving is above $50", () => {
    // 5M * $10 + 0.5M * $30 = $65 against $6.50: saves $58.50.
    const report = analyseWorkload([makeLine({ requestsPerMonth: 500 })], [big, cheap], tiers);
    expect(report.lines[0].recommendedModel.id).toBe("cheap");
  });
});

describe("near ties", () => {
  // 1,000M input and 100M output. "big" costs $13,000, "basic" $130.
  const big = makeModel("big", 10, 30);
  const basic = makeModel("basic", 0.1, 0.3, { size: "small" });
  const line = makeLine({ quality: "cheapest" });

  it("prefers the better tier when it costs almost the same", () => {
    // $135 is within 10% of $130.
    const strong = makeModel("strong", 0.105, 0.3);
    const tiers = { big: inTier("frontier"), basic: inTier("basic"), strong: inTier("strong") };
    expect(analyseWorkload([line], [big, basic, strong], tiers).lines[0].recommendedModel.id).toBe("strong");
  });

  it("takes the cheapest when the gap is real", () => {
    // $150 is 15% more than $130.
    const strong = makeModel("strong", 0.12, 0.3);
    const tiers = { big: inTier("frontier"), basic: inTier("basic"), strong: inTier("strong") };
    expect(analyseWorkload([line], [big, basic, strong], tiers).lines[0].recommendedModel.id).toBe("basic");
  });
});

describe("a current model below the quality asked for", () => {
  it("is kept when better models cost more, and the report says it falls short", () => {
    const weak = makeModel("big", 1, 3);
    const best = makeModel("best", 10, 30);
    const tiers = { big: inTier("basic"), best: inTier("frontier") };
    const [line] = analyseWorkload([makeLine({ quality: "frontier" })], [weak, best], tiers).lines;
    expect(line.recommendedModel.id).toBe("big");
    expect(line.reason).toContain("rated below the quality you asked for");
    expect(line.reason).toContain("best");
  });
});
