import type { Model } from "../domain/model";
import { QUALITY_TIERS, type TierPlacement, type TierTable } from "../domain/tier";
import type { WorkloadLine } from "../domain/workload";
import { ACCEPTED_TIERS, EASY_REQUEST_SHARE } from "./assumptions";
import { billLine, type Bill } from "./billing";

/** A model we could recommend for a line, with what the line would cost on it. */
export interface Candidate {
  model: Model;
  placement: TierPlacement;
  bill: Bill;
}

/** Models with evidence for this task type. Legacy and unplaced models are left out. */
function placedModels(line: WorkloadLine, catalogue: readonly Model[], tiers: TierTable): Candidate[] {
  return catalogue.flatMap((model) => {
    const placement = tiers[model.id]?.[line.taskType];
    if (model.legacy || !placement) return [];
    return [{ model, placement, bill: billLine(line, model) }];
  });
}

/**
 * Cheapest first. Several models share a price, so ties go to the option that is
 * easiest to accept: `preferred` itself, then the better tier, then its provider.
 */
function byCost(preferred: Model) {
  const tierRank = (c: Candidate) => QUALITY_TIERS.indexOf(c.placement.tier);
  const notSameModel = (c: Candidate) => Number(c.model.id !== preferred.id);
  const notSameProvider = (c: Candidate) => Number(c.model.provider !== preferred.provider);
  return (a: Candidate, b: Candidate) =>
    a.bill.total - b.bill.total ||
    notSameModel(a) - notSameModel(b) ||
    tierRank(a) - tierRank(b) ||
    notSameProvider(a) - notSameProvider(b);
}

/** Every model that meets the line's quality requirement, cheapest first. */
export function qualifyingModels(
  line: WorkloadLine,
  current: Model,
  catalogue: readonly Model[],
  tiers: TierTable,
): Candidate[] {
  const accepted = ACCEPTED_TIERS[line.quality];
  return placedModels(line, catalogue, tiers)
    .filter((candidate) => accepted.includes(candidate.placement.tier))
    .sort(byCost(current));
}

export interface Route {
  model: Model;
  bill: Bill;
  share: number;
}

/**
 * A small model for the easy requests, or undefined when routing would not save
 * money. The small model may sit below the required tier, because it only gets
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
  if (!cheapest || cheapest.bill.total >= main.bill.total) return undefined;
  return { model: cheapest.model, bill: cheapest.bill, share: EASY_REQUEST_SHARE[line.taskType] };
}
