import type { Model } from "./model";
import type { TierPlacement } from "./tier";

/**
 * Levers in the order they are applied. First decide which model serves each
 * request (downgrade, routing), then how those tokens are billed (caching, batch).
 * Each lever is measured on the cost left by the ones before it, so the savings
 * add up to the total and nothing is counted twice.
 */
export const LEVERS = ["downgrade", "routing", "caching", "batch"] as const;
export type Lever = (typeof LEVERS)[number];

/** Monthly USD saved by each lever. */
export type LeverSavings = Record<Lever, number>;

/** One of the up to three models compared for a line. */
export interface ModelOption {
  model: Model;
  placement: TierPlacement;
  /** Monthly cost of the line on this model with caching and batch applied. */
  monthlyCost: number;
  tradeOff: string;
}

export interface LineReport {
  lineId: string;
  label: string;
  currentModel: Model;
  /** Same as `currentModel` when no switch is worth making. */
  recommendedModel: Model;
  currentCost: number;
  optimisedCost: number;
  savings: LeverSavings;
  /** Present when a share of requests goes to a smaller model. */
  routing?: { model: Model; share: number };
  /** One sentence explaining the recommendation. */
  reason: string;
  options: ModelOption[];
}

export interface WorkloadReport {
  lines: LineReport[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  savings: LeverSavings;
  /** Meterline's assumed 20% discount. Kept out of the headline savings. */
  committed: { discount: number; extraMonthlySavings: number; monthlyCost: number };
  verdict: "efficient" | "moderate" | "large";
}
