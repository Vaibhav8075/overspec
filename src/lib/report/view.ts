import { z } from "zod";
import type { Model } from "../domain/model";
import { QUALITY_TIERS, type TierTable } from "../domain/tier";
import { QUALITY_REQUIREMENTS, TASK_TYPES, type Workload } from "../domain/workload";
import { analyseWorkload } from "../engine/analyse";

const usd = z.number().min(0);
const model = z.object({ name: z.string(), provider: z.string() });
const leverSavings = z.object({ downgrade: usd, routing: usd, caching: usd, batch: usd });

const optionSchema = model.extend({
  inputPrice: usd,
  outputPrice: usd,
  tier: z.enum(QUALITY_TIERS),
  evidence: z.string(),
  evidenceUrl: z.url(),
  monthlyCost: usd,
  tradeOff: z.string(),
  /** The model in use today, and the one we suggest. Both can be the same. */
  isCurrent: z.boolean(),
  isPick: z.boolean(),
});

const lineSchema = z.object({
  label: z.string(),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_REQUIREMENTS),
  requestsPerMonth: z.number(),
  inputTokens: z.number(),
  outputTokens: z.number(),
  modelName: z.string(),
  currentCost: usd,
  optimisedCost: usd,
  /** What to change and why, in a sentence. */
  reason: z.string(),
  options: z.array(optionSchema),
});

const priceSourceSchema = z.object({ provider: z.string(), url: z.url(), checkedOn: z.iso.date() });

/**
 * Everything the results page shows, as plain data. It is stored with a shared
 * report, so reading one back goes through this schema instead of being trusted.
 */
export const reportViewSchema = z.object({
  lines: z.array(lineSchema).min(1),
  currentMonthly: usd,
  optimisedMonthly: usd,
  monthlySavings: usd,
  annualSavings: usd,
  savings: leverSavings,
  committed: z.object({ discount: z.number(), extraMonthlySavings: usd, monthlyCost: usd }),
  verdict: z.enum(["efficient", "moderate", "large"]),
  /** Pricing conditions of the models involved, one entry per model. */
  notes: z.array(z.object({ modelName: z.string(), note: z.string() })),
  sources: z.array(priceSourceSchema),
});

export type ReportView = z.infer<typeof reportViewSchema>;
export type LineView = z.infer<typeof lineSchema>;
export type OptionView = z.infer<typeof optionSchema>;
export type PriceSource = z.infer<typeof priceSourceSchema>;

/** One entry per provider, in the order the models are given. */
export function priceSources(models: readonly Model[]): PriceSource[] {
  const byProvider = new Map<string, PriceSource>();
  for (const { provider, source, checkedOn } of models) {
    if (!byProvider.has(provider)) byProvider.set(provider, { provider, url: source, checkedOn });
  }
  return [...byProvider.values()];
}

/** Runs the engine and keeps only what the page shows. */
export function buildReportView(
  workload: Workload,
  catalogue: readonly Model[],
  tiers: TierTable,
): ReportView {
  const { lines, ...totals } = analyseWorkload(workload, catalogue, tiers);
  const models = new Set(
    lines.flatMap((line) => [
      line.currentModel,
      line.recommendedModel,
      ...(line.routing ? [line.routing.model] : []),
      ...line.options.map((option) => option.model),
    ]),
  );
  return {
    ...totals,
    lines: lines.map((line, index) => ({
      label: line.label,
      taskType: workload[index].taskType,
      quality: workload[index].quality,
      requestsPerMonth: workload[index].requestsPerMonth,
      inputTokens: workload[index].inputTokens,
      outputTokens: workload[index].outputTokens,
      modelName: line.currentModel.name,
      currentCost: line.currentCost,
      optimisedCost: line.optimisedCost,
      reason: line.reason,
      options: line.options.map(({ model, placement, monthlyCost, tradeOff }) => ({
        name: model.name,
        provider: model.provider,
        inputPrice: model.inputPrice,
        outputPrice: model.outputPrice,
        tier: placement.tier,
        evidence: placement.evidence,
        evidenceUrl: placement.source,
        monthlyCost,
        tradeOff,
        isCurrent: model.id === line.currentModel.id,
        isPick: model.id === line.recommendedModel.id,
      })),
    })),
    notes: [...models].flatMap(({ name, note }) => (note ? [{ modelName: name, note }] : [])),
    sources: priceSources([...models]),
  };
}
