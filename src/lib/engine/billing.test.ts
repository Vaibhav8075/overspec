import { describe, expect, it } from "vitest";
import { ASSUMED_MIN_PREFIX_TOKENS } from "./assumptions";
import { billLine } from "./billing";
import { cachePrices, halfPriceBatch, makeLine, makeModel } from "./fixtures";

// makeLine() on a $10 / $20 model: 1,000M x $10 + 100M x $20 = $12,000 at list price.
// With reads at $1 and writes at $12.50, a cached token averages 0.9 x 1 + 0.1 x 12.5 = $2.15.
// Half the input is prefix: 500M x (10 - 2.15) = $3,925 saved, leaving $8,075.
const cache = cachePrices(1, 12.5);
const halfPrefix = { repeatedPrefixShare: 0.5 };

describe("caching", () => {
  it("bills 90% of the prefix as reads and 10% as writes", () => {
    const bill = billLine(makeLine(halfPrefix), makeModel("big", 10, 20, { caching: cache }));
    expect(bill.list).toBeCloseTo(12_000);
    expect(bill.cachingSaving).toBeCloseTo(3_925);
    expect(bill.total).toBeCloseTo(8_075);
  });

  it("saves nothing when the prefix is shorter than the provider's minimum", () => {
    // The prefix is 10,000 x 0.5 = 5,000 tokens.
    const billWithMinimum = (minimum: number) =>
      billLine(makeLine(halfPrefix), makeModel("big", 10, 20, { caching: cachePrices(1, 12.5, minimum) }));
    expect(billWithMinimum(5_001).cachingSaving).toBe(0);
    expect(billWithMinimum(5_000).cachingSaving).toBeCloseTo(3_925);
  });

  it("uses a cautious minimum when the provider publishes none", () => {
    const caching = { ...cache, minPrefixTokens: undefined };
    const savingFor = (inputTokens: number) =>
      billLine(makeLine({ inputTokens, repeatedPrefixShare: 1 }), makeModel("big", 10, 20, { caching })).cachingSaving;
    expect(savingFor(ASSUMED_MIN_PREFIX_TOKENS - 1)).toBe(0);
    expect(savingFor(ASSUMED_MIN_PREFIX_TOKENS)).toBeGreaterThan(0);
  });

  it("is skipped when the write surcharge costs more than the reads save", () => {
    // 0.9 x 9 + 0.1 x 20 = $10.10, more than the plain $10.
    const bill = billLine(makeLine(halfPrefix), makeModel("big", 10, 20, { caching: cachePrices(9, 20) }));
    expect(bill.cachingSaving).toBe(0);
    expect(bill.total).toBeCloseTo(12_000);
  });
});

describe("work that can wait", () => {
  it("gets the deferred price on its share only", () => {
    // 40% of $12,000 at half price saves $2,400.
    const bill = billLine(makeLine({ batchableShare: 0.4 }), makeModel("big", 10, 20, { deferred: halfPriceBatch(true) }));
    expect(bill.deferredSaving).toBeCloseTo(2_400);
    expect(bill.total).toBeCloseTo(9_600);
  });

  it("saves nothing with a provider that has no deferred discount", () => {
    const bill = billLine(makeLine({ batchableShare: 1 }), makeModel("big", 10, 20));
    expect(bill.deferredSaving).toBe(0);
    expect(bill.total).toBeCloseTo(12_000);
  });

  it("discounts the cached price where the two stack", () => {
    // Batch takes half of 40% of the $8,075 left after caching: $1,615.
    const model = makeModel("big", 10, 20, { caching: cache, deferred: halfPriceBatch(true) });
    const bill = billLine(makeLine({ ...halfPrefix, batchableShare: 0.4 }), model);
    expect(bill.cachingSaving).toBeCloseTo(3_925);
    expect(bill.deferredSaving).toBeCloseTo(1_615);
    expect(bill.total).toBeCloseTo(6_460);
  });

  it("takes batch instead of caching where they do not stack and batch is cheaper", () => {
    // Batch: 12,000 x 0.5 = $6,000, cheaper than $8,075 cached. So 60% of requests are
    // cached (0.6 x 3,925 = $2,355 saved) and 40% go to batch (0.4 x 6,000 = $2,400 saved).
    const model = makeModel("big", 10, 20, { caching: cache, deferred: halfPriceBatch(false) });
    const bill = billLine(makeLine({ ...halfPrefix, batchableShare: 0.4 }), model);
    expect(bill.cachingSaving).toBeCloseTo(2_355);
    expect(bill.deferredSaving).toBeCloseTo(2_400);
    expect(bill.total).toBeCloseTo(7_245);
  });

  it("keeps caching where they do not stack and caching is cheaper", () => {
    // The whole input is prefix: 1,000M x 7.85 = $7,850 saved, leaving $4,150 against $6,000 for batch.
    const model = makeModel("big", 10, 20, { caching: cache, deferred: halfPriceBatch(false) });
    const bill = billLine(makeLine({ repeatedPrefixShare: 1, batchableShare: 0.4 }), model);
    expect(bill.cachingSaving).toBeCloseTo(7_850);
    expect(bill.deferredSaving).toBe(0);
    expect(bill.total).toBeCloseTo(4_150);
  });
});
