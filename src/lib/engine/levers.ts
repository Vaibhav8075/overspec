import { LEVERS, type LeverSavings } from "../domain/report";
import type { Bill } from "./billing";

export function noSavings(): LeverSavings {
  return { downgrade: 0, routing: 0, caching: 0, batch: 0 };
}

export function addSavings(a: LeverSavings, b: LeverSavings): LeverSavings {
  const sum = noSavings();
  for (const lever of LEVERS) sum[lever] = a[lever] + b[lever];
  return sum;
}

export function totalSavings(savings: LeverSavings): number {
  return LEVERS.reduce((sum, lever) => sum + savings[lever], 0);
}

/**
 * Credits each lever with the drop it causes in the bill left by the levers before it.
 *
 * One case needs care. The recommended model can have a higher list price than the
 * current one and still be cheaper once caching and batch apply. The switch alone
 * would then "save" a negative amount. So a lever only earns credit once it takes the
 * bill below the lowest point reached so far: the switch gets zero, and the discounts
 * first win back the higher list price before they count as savings. The levers still
 * add up to exactly the current cost minus the final cost.
 */
export function attributeSavings(currentCost: number, afterSwitch: Bill, afterRouting: Bill): LeverSavings {
  const costAfter: LeverSavings = {
    downgrade: afterSwitch.list,
    routing: afterRouting.list,
    caching: afterRouting.list - afterRouting.cachingSaving,
    batch: afterRouting.total,
  };
  const savings = noSavings();
  let lowest = currentCost;
  for (const lever of LEVERS) {
    const next = Math.min(lowest, costAfter[lever]);
    savings[lever] = lowest - next;
    lowest = next;
  }
  return savings;
}
