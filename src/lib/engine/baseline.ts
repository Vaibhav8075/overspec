import type { Model } from "../domain/model";
import type { WorkloadLine } from "../domain/workload";

export const TOKENS_PER_PRICE_UNIT = 1_000_000;

export interface LineCost {
  lineId: string;
  inputCost: number;
  outputCost: number;
  total: number;
}

export interface BaselineReport {
  lines: LineCost[];
  monthlyTotal: number;
}

type CostInputs = Pick<
  WorkloadLine,
  "id" | "modelId" | "requestsPerMonth" | "inputTokens" | "outputTokens"
>;

export class UnknownModelError extends Error {
  constructor(readonly modelId: string) {
    super(`No price is recorded for model "${modelId}"`);
    this.name = "UnknownModelError";
  }
}

/** The model at the prices a request of this length pays. Usually the model itself. */
export function pricedFor(model: Model, inputTokens: number): Model {
  const { longPrompt, caching } = model;
  if (!longPrompt || inputTokens <= longPrompt.aboveTokens) return model;
  const { inputMultiplier, outputMultiplier } = longPrompt;
  return {
    ...model,
    inputPrice: model.inputPrice * inputMultiplier,
    outputPrice: model.outputPrice * outputMultiplier,
    ...(caching && {
      caching: {
        ...caching,
        readPrice: caching.readPrice * inputMultiplier,
        writePrice: caching.writePrice * inputMultiplier,
      },
    }),
  };
}

/** Monthly list-price cost of one line in USD, before any optimisation. */
export function lineCost(line: CostInputs, model: Model): LineCost {
  const perRequestToMonthly = line.requestsPerMonth / TOKENS_PER_PRICE_UNIT;
  const { inputPrice, outputPrice } = pricedFor(model, line.inputTokens);
  const inputCost = line.inputTokens * inputPrice * perRequestToMonthly;
  const outputCost = line.outputTokens * outputPrice * perRequestToMonthly;
  return { lineId: line.id, inputCost, outputCost, total: inputCost + outputCost };
}

/** What the workload costs today. Throws instead of guessing a missing price. */
export function baselineCost(
  workload: readonly CostInputs[],
  catalogue: readonly Model[],
): BaselineReport {
  const byId = new Map(catalogue.map((model) => [model.id, model]));
  const lines = workload.map((line) => {
    const model = byId.get(line.modelId);
    if (!model) throw new UnknownModelError(line.modelId);
    return lineCost(line, model);
  });
  return { lines, monthlyTotal: lines.reduce((sum, line) => sum + line.total, 0) };
}
