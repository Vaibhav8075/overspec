import { describe, expect, it } from "vitest";
import type { Model } from "../domain/model";
import { LEVERS } from "../domain/report";
import { QUALITY_TIERS, type TierTable } from "../domain/tier";
import { QUALITY_REQUIREMENTS, TASK_TYPES, type WorkloadLine } from "../domain/workload";
import { analyseWorkload } from "./analyse";
import { ACCEPTED_TIERS, MIN_SAVING_TO_CHANGE_MODEL } from "./assumptions";
import { cachePrices, halfPriceBatch, inTier, makeLine, makeModel } from "./fixtures";
import { totalSavings } from "./levers";

/** Park-Miller generator with a fixed seed, so a failing case can be run again. */
function makeRandom(seed: number) {
  let state = seed;
  const next = () => {
    state = (state * 48_271) % 2_147_483_647;
    return state / 2_147_483_647;
  };
  const between = (low: number, high: number) => low + next() * (high - low);
  return {
    chance: (probability: number) => next() < probability,
    between,
    integer: (low: number, high: number) => Math.round(between(low, high)),
    pick: <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)],
  };
}
type Random = ReturnType<typeof makeRandom>;

function randomModel(random: Random, id: string): Model {
  const inputPrice = random.between(0.05, 15);
  return makeModel(id, inputPrice, inputPrice * random.between(1, 6), {
    provider: random.pick(["One", "Two", "Three"]),
    size: random.pick(["flagship", "mid", "small"]),
    legacy: random.chance(0.2),
    // Some of these write prices make caching a bad deal on purpose.
    caching: random.chance(0.7)
      ? cachePrices(inputPrice * random.between(0.02, 1), inputPrice * random.between(1, 3), random.integer(0, 4_000))
      : undefined,
    deferred: random.chance(0.6)
      ? { ...halfPriceBatch(random.chance(0.5)), multiplier: random.between(0.3, 0.9) }
      : undefined,
  });
}

function randomLine(random: Random, id: string, catalogue: Model[]): WorkloadLine {
  const share = () => random.pick([0, 1, random.between(0, 1)]);
  return makeLine({
    id,
    modelId: random.pick(catalogue).id,
    requestsPerMonth: random.integer(1, 5_000_000),
    inputTokens: random.integer(0, 50_000),
    outputTokens: random.integer(0, 5_000),
    taskType: random.pick(TASK_TYPES),
    quality: random.pick(QUALITY_REQUIREMENTS),
    repeatedPrefixShare: share(),
    batchableShare: share(),
  });
}

describe("rules that must hold for any workload", () => {
  it("holds for 2,000 generated workloads", () => {
    const random = makeRandom(20_261_225);
    let switched = 0;
    let routed = 0;

    for (let run = 0; run < 2_000; run++) {
      const catalogue = Array.from({ length: 8 }, (_, i) => randomModel(random, `m${i}`));
      const tiers: TierTable = Object.fromEntries(
        catalogue.filter(() => random.chance(0.8)).map((model) => [model.id, inTier(random.pick(QUALITY_TIERS))]),
      );
      const workload = Array.from({ length: 3 }, (_, i) => randomLine(random, `line${i}`, catalogue));
      const report = analyseWorkload(workload, catalogue, tiers);

      report.lines.forEach((line, i) => {
        const input = workload[i];
        const where = `run ${run}, line ${i}`;
        // Allows for rounding in the last digits of large bills.
        const tolerance = 1e-9 * (1 + line.currentCost);

        for (const lever of LEVERS) expect(line.savings[lever], where).toBeGreaterThanOrEqual(0);
        const gap = totalSavings(line.savings) - (line.currentCost - line.optimisedCost);
        expect(Math.abs(gap), where).toBeLessThan(tolerance);
        expect(line.optimisedCost, where).toBeLessThanOrEqual(line.currentCost + tolerance);
        expect(line.optimisedCost, where).toBeGreaterThanOrEqual(-tolerance);

        if (line.recommendedModel.id !== line.currentModel.id) {
          switched++;
          const tier = tiers[line.recommendedModel.id]?.[input.taskType]?.tier;
          expect(tier && ACCEPTED_TIERS[input.quality].includes(tier), where).toBe(true);
          expect(line.recommendedModel.legacy, where).toBe(false);
        }
        if (line.routing) {
          routed++;
          expect(input.quality, where).not.toBe("frontier");
          expect(line.routing.model.size, where).toBe("small");
          expect(line.routing.model.legacy, where).toBe(false);
        }
        for (const option of line.options) {
          expect(option.model.legacy, where).toBe(false);
          // A cheaper option may be shown only when the gap is too small to act on: up to
          // one threshold for a better tier, plus one for not being worth the move.
          expect(line.optimisedCost, where).toBeLessThanOrEqual(option.monthlyCost + tolerance + 2 * MIN_SAVING_TO_CHANGE_MODEL);
        }
      });

      const lineTotal = report.lines.reduce((sum, line) => sum + totalSavings(line.savings), 0);
      expect(Math.abs(report.monthlySavings - lineTotal)).toBeLessThan(1e-9 * (1 + report.currentMonthly));
    }

    // The sweep is only useful if it reaches the interesting branches.
    expect(switched).toBeGreaterThan(500);
    expect(routed).toBeGreaterThan(200);
  });
});
