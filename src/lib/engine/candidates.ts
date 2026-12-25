import type { Model } from "../domain/model";
import { QUALITY_TIERS, type TierPlacement, type TierTable } from "../domain/tier";
import type { WorkloadLine } from "../domain/workload";
import { ACCEPTED_TIERS, EASY_REQUEST_SHARE, MIN_SAVING_TO_CHANGE_MODEL, NEAR_TIE } from "./assumptions";
import { billLine, type Bill } from "./billing";

/** A model we could recommend for a line, with what the line would cost on it. */
export interface Candidate {
  model: Model;
  placement: TierPlacement;
  bill: Bill;
}

/** Models with evidence for this task type that can hold the request. Legacy models are left out. */
function placedModels(line: WorkloadLine, catalogue: readonly Model[], tiers: TierTable): Candidate[] {
  return catalogue.flatMap((model) => {
    const placement = tiers[model.id]?.[line.taskType];
    const fits = line.inputTokens + line.outputTokens <= (model.contextTokens ?? Infinity);
    if (model.legacy || !placement || !fits) return [];
    return [{ model, placement, bill: billLine(line, model) }];
  });
}

/** 0 for the best tier. */
function tierRank(candidate: Candidate): number {
  return QUALITY_TIERS.indexOf(candidate.placement.tier);
}

/**
 * Cheapest first. Several models share a price, so ties go to the option that is
 * easiest to accept: `preferred` itself, then the better tier, then its provider.
 */
function byCost(preferred: Model) {
  const notSameModel = (c: Candidate) => Number(c.model.id !== preferred.id);
  const notSameProvider = (c: Candidate) => Number(c.model.provider !== preferred.provider);
  return (a: Candidate, b: Candidate) =>
    a.bill.total - b.bill.total ||
    notSameModel(a) - notSameModel(b) ||
    tierRank(a) - tierRank(b) ||
    notSameProvider(a) - notSameProvider(b);
}

/** Moves a better-tier model to the front when it costs almost the same as the cheapest. */
function preferBetterTier(sorted: Candidate[]): Candidate[] {
  const cheapest = sorted[0];
  if (!cheapest) return sorted;
  const limit = cheapest.bill.total + Math.min(cheapest.bill.total * NEAR_TIE, MIN_SAVING_TO_CHANGE_MODEL);
  const best = sorted
    .filter((candidate) => candidate.bill.total <= limit)
    .reduce((a, b) => (tierRank(b) < tierRank(a) ? b : a));
  return [best, ...sorted.filter((candidate) => candidate !== best)];
}

/** Every model that meets the line's quality requirement. The best pick is first, the rest by cost. */
export function qualifyingModels(
  line: WorkloadLine,
  current: Model,
  catalogue: readonly Model[],
  tiers: TierTable,
): Candidate[] {
  const accepted = ACCEPTED_TIERS[line.quality];
  const sorted = placedModels(line, catalogue, tiers)
    .filter((candidate) => accepted.includes(candidate.placement.tier))
    .sort(byCost(current));
  return preferBetterTier(sorted);
}

export interface Route {
  model: Model;
  bill: Bill;
  share: number;
}

/**
 * A small model for the easy requests, or undefined when routing would not save
 * enough to be worth running. The small model may sit below the required tier, because it only gets
 * the easy share, but it still needs a placement for the task.
 */
export function findRoute(
  line: WorkloadLine,
  main: { model: Model; bill: Bill },
  catalogue: readonly Model[],
  tiers: TierTable,
): Route | undefined {
  if (line.quality === "frontier") return undefined;
  const [cheapest] = placedModels(line, catalogue, tiers)
    .filter((candidate) => candidate.model.size === "small")
    .sort(byCost(main.model));
  if (!cheapest) return undefined;
  const share = EASY_REQUEST_SHARE[line.taskType];
  const saving = share * (main.bill.total - cheapest.bill.total);
  if (saving < MIN_SAVING_TO_CHANGE_MODEL) return undefined;
  return { model: cheapest.model, bill: cheapest.bill, share };
}
