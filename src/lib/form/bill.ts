import type { Model } from "../domain/model";
import type { WorkloadReport } from "../domain/report";
import type { TierTable } from "../domain/tier";
import type { Workload } from "../domain/workload";
import { analyseWorkload } from "../engine/analyse";

export interface BillLine {
  lineId: string;
  label: string;
  modelName: string;
  requestsPerMonth: number;
  currentCost: number;
  optimisedCost: number;
  /** What to change and why, in a sentence. */
  reason: string;
}

export interface PriceSource {
  provider: string;
  url: string;
  checkedOn: string;
}

/** Everything the result shows. Built on the server, plain data only. */
export interface Bill {
  lines: BillLine[];
  currentMonthly: number;
  optimisedMonthly: number;
  annualSavings: number;
  verdict: WorkloadReport["verdict"];
  /** Pricing conditions of the models involved, one entry per model. */
  notes: { modelName: string; note: string }[];
  sources: PriceSource[];
}

/** One entry per provider, in the order the models are given. */
export function priceSources(models: readonly Model[]): PriceSource[] {
  const byProvider = new Map<string, PriceSource>();
  for (const { provider, source, checkedOn } of models) {
    if (!byProvider.has(provider)) byProvider.set(provider, { provider, url: source, checkedOn });
  }
  return [...byProvider.values()];
}

/** The savings report cut down to what the page shows, so no benchmark evidence is sent along. */
export function buildBill(workload: Workload, catalogue: readonly Model[], tiers: TierTable): Bill {
  const report = analyseWorkload(workload, catalogue, tiers);
  const models = new Set(
    report.lines.flatMap((line) => [
      line.currentModel,
      line.recommendedModel,
      ...(line.routing ? [line.routing.model] : []),
    ]),
  );
  return {
    lines: report.lines.map((line, index) => ({
      lineId: line.lineId,
      label: line.label,
      modelName: line.currentModel.name,
      requestsPerMonth: workload[index].requestsPerMonth,
      currentCost: line.currentCost,
      optimisedCost: line.optimisedCost,
      reason: line.reason,
    })),
    currentMonthly: report.currentMonthly,
    optimisedMonthly: report.optimisedMonthly,
    annualSavings: report.annualSavings,
    verdict: report.verdict,
    notes: [...models].flatMap(({ name, note }) => (note ? [{ modelName: name, note }] : [])),
    sources: priceSources([...models]),
  };
}
