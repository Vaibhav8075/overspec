import type { Model } from "../domain/model";
import type { LineReport, WorkloadReport } from "../domain/report";
import type { TierTable } from "../domain/tier";
import type { Workload, WorkloadLine } from "../domain/workload";
import { COMMITTED_DISCOUNT, EFFICIENT_BELOW, LARGE_SAVINGS_ABOVE } from "./assumptions";
import { UnknownModelError } from "./baseline";
import { billLine, splitBill } from "./billing";
import { findRoute, qualifyingModels } from "./candidates";
import { addSavings, attributeSavings, noSavings, totalSavings } from "./levers";
import { describeTradeOff, explainLine } from "./wording";

const MAX_OPTIONS = 3;

function analyseLine(line: WorkloadLine, catalogue: readonly Model[], tiers: TierTable): LineReport {
  const currentModel = catalogue.find((model) => model.id === line.modelId);
  if (!currentModel) throw new UnknownModelError(line.modelId);
  const current = { model: currentModel, bill: billLine(line, currentModel) };
  // Today's bill is plain list price: we do not know which discounts are already in use.
  const currentCost = current.bill.list;

  // Switch. Every model is compared after caching and batch, the current one included.
  // Routing can be left out of the comparison: it replaces the same share of the bill
  // with the same small model whichever main model is chosen, so the order cannot change.
  const candidates = qualifyingModels(line, currentModel, catalogue, tiers);
  const cheapest = candidates[0];
  const switchedTo = cheapest && cheapest.bill.total < current.bill.total ? cheapest : undefined;
  const main = switchedTo ?? current;

  const route = findRoute(line, main, catalogue, tiers);
  const finalBill = route ? splitBill(main.bill, route.bill, route.share) : main.bill;

  const savings = attributeSavings(currentCost, main.bill, finalBill);
  const currentTier = tiers[currentModel.id]?.[line.taskType]?.tier;
  return {
    lineId: line.id,
    label: line.label,
    currentModel,
    recommendedModel: main.model,
    currentCost,
    optimisedCost: finalBill.total,
    savings,
    ...(route && { routing: { model: route.model, share: route.share } }),
    reason: explainLine({
      line,
      current: currentModel,
      currentCost,
      main,
      switchedTo,
      route,
      saved: totalSavings(savings),
    }),
    options: candidates.slice(0, MAX_OPTIONS).map((option) => ({
      model: option.model,
      placement: option.placement,
      monthlyCost: option.bill.total,
      tradeOff: describeTradeOff(option, current, currentTier),
    })),
  };
}

function verdictFor(monthlySavings: number): WorkloadReport["verdict"] {
  if (monthlySavings > LARGE_SAVINGS_ABOVE) return "large";
  if (monthlySavings < EFFICIENT_BELOW) return "efficient";
  return "moderate";
}

/** Finds the savings in a workload. Same input, same answer: prices and rules only, no LLM. */
export function analyseWorkload(
  workload: Workload,
  catalogue: readonly Model[],
  tiers: TierTable,
): WorkloadReport {
  const lines = workload.map((line) => analyseLine(line, catalogue, tiers));
  const currentMonthly = lines.reduce((sum, line) => sum + line.currentCost, 0);
  const optimisedMonthly = lines.reduce((sum, line) => sum + line.optimisedCost, 0);
  const savings = lines.reduce((sum, line) => addSavings(sum, line.savings), noSavings());
  const monthlySavings = totalSavings(savings);
  const extraMonthlySavings = optimisedMonthly * COMMITTED_DISCOUNT;
  return {
    lines,
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savings,
    committed: {
      discount: COMMITTED_DISCOUNT,
      extraMonthlySavings,
      monthlyCost: optimisedMonthly - extraMonthlySavings,
    },
    verdict: verdictFor(monthlySavings),
  };
}
