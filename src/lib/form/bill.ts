import type { Model } from "../domain/model";
import type { Workload } from "../domain/workload";
import { baselineCost, UnknownModelError } from "../engine/baseline";

export interface BillLine {
  lineId: string;
  label: string;
  modelName: string;
  provider: string;
  requestsPerMonth: number;
  inputCost: number;
  outputCost: number;
  total: number;
  /** A pricing condition worth knowing, such as a surcharge for long prompts. */
  note?: string;
}

export interface PriceSource {
  provider: string;
  url: string;
  checkedOn: string;
}

/** Everything the first result shows. Built on the server, plain data only. */
export interface Bill {
  lines: BillLine[];
  monthlyTotal: number;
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

/** Today's cost with the names and sources a person needs to check it. */
export function buildBill(workload: Workload, catalogue: readonly Model[]): Bill {
  const { lines, monthlyTotal } = baselineCost(workload, catalogue);
  const byId = new Map(catalogue.map((model) => [model.id, model]));
  const models = workload.map((line) => {
    const model = byId.get(line.modelId);
    if (!model) throw new UnknownModelError(line.modelId);
    return model;
  });

  return {
    lines: workload.map((line, index) => ({
      ...lines[index],
      label: line.label,
      modelName: models[index].name,
      provider: models[index].provider,
      requestsPerMonth: line.requestsPerMonth,
      ...(models[index].note && { note: models[index].note }),
    })),
    monthlyTotal,
    sources: priceSources(models),
  };
}
