import type { Model } from "../domain/model";
import type { TaskType, WorkloadLine } from "../domain/workload";
import { QUALITY_TIERS, type QualityTier } from "../domain/tier";
import type { Bill } from "./billing";
import type { Candidate, Route } from "./candidates";

const TASK_NAMES: Readonly<Record<TaskType, string>> = {
  chat: "chat",
  classification: "classification",
  summarisation: "summarisation",
  code: "code generation",
  rag: "RAG",
  agentic: "agentic work",
};

/** Cents matter on small bills and are noise on large ones. */
function usd(amount: number): string {
  const digits = amount < 100 ? 2 : 0;
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function joinWithAnd(parts: string[]): string {
  if (parts.length < 2) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

function compareTiers(tier: QualityTier, current: Model, currentTier: QualityTier | undefined): string {
  const name = `${capitalise(tier)} tier`;
  if (!currentTier) return `${name}, while ${current.name} has no tier for this task`;
  if (tier === currentTier) return `${name}, the same as ${current.name}`;
  const isBetter = QUALITY_TIERS.indexOf(tier) < QUALITY_TIERS.indexOf(currentTier);
  return `${name}, ${isBetter ? "above" : "below"} ${current.name} (${currentTier})`;
}

/** One line on what choosing this option would mean. Both prices include caching and batch. */
export function describeTradeOff(
  option: Candidate,
  current: { model: Model; bill: Bill },
  currentTier: QualityTier | undefined,
): string {
  if (option.model.id === current.model.id) {
    return `${capitalise(option.placement.tier)} tier; your current model, so there is nothing to migrate or re-test.`;
  }
  const difference = option.bill.total - current.bill.total;
  const price =
    Math.abs(difference) < 0.005
      ? `costs the same as ${current.model.name}`
      : `${usd(Math.abs(difference))} a month ${difference < 0 ? "less" : "more"} than ${current.model.name}`;
  const provider =
    option.model.provider === current.model.provider
      ? `stays with ${option.model.provider}`
      : `means moving from ${current.model.provider} to ${option.model.provider}`;
  return `${compareTiers(option.placement.tier, current.model, currentTier)}; ${price} with the same discounts applied; ${provider}.`;
}

/** Names the discount for work that can wait, which depends on the models that give it. */
function describeDeferred(models: Model[]): string {
  const kinds = new Set(models.map((model) => model.deferred?.kind));
  if (kinds.size > 1) return "use batch or off-peak pricing for requests that can wait";
  return kinds.has("off-peak")
    ? "run requests that can wait at off-peak hours"
    : "use batch pricing for requests that can wait";
}

interface Recommendation {
  line: WorkloadLine;
  current: Model;
  currentCost: number;
  main: { model: Model; bill: Bill };
  /** Present only when the line moves to another model. */
  switchedTo?: Candidate;
  route?: Route;
  /** Present when the model being kept is below the quality asked for: the cheapest that meets it. */
  meetsQuality?: Candidate;
  saved: number;
}

/** Says what to change and what it saves, and warns if the current model falls short. */
export function explainLine(recommendation: Recommendation): string {
  const { current, line, meetsQuality } = recommendation;
  const advice = describeChange(recommendation);
  if (!meetsQuality) return advice;
  return `${advice} But ${current.name} is rated below the quality you asked for in ${TASK_NAMES[line.taskType]}; the cheapest model that meets it is ${meetsQuality.model.name}, at ${usd(meetsQuality.bill.total)} a month.`;
}

function describeChange({ line, current, currentCost, main, switchedTo, route, saved }: Recommendation): string {
  const task = TASK_NAMES[line.taskType];
  if (saved <= 0) {
    return `Keep ${current.name}: no model rated for ${task} at this quality level is cheap enough to be worth the move, and routing, caching and batch pricing would not lower this bill.`;
  }

  const actions: string[] = [];
  if (switchedTo) {
    const dearerAtList = switchedTo.bill.list > currentCost;
    const caveat = dearerAtList ? "; a higher list price, but cheaper after its discounts" : "";
    actions.push(`switch from ${current.name} to ${main.model.name} (${switchedTo.placement.tier} tier for ${task}${caveat})`);
  } else {
    actions.push(`keep ${current.name}`);
  }
  if (route) {
    actions.push(`send the easiest requests (an assumed ${Math.round(route.share * 100)}%) to ${route.model.name}`);
  }
  const inUse = route ? [main, route] : [main];
  if (inUse.some(({ bill }) => bill.cachingSaving > 0)) {
    actions.push("cache the repeated prompt prefix");
  }
  const deferring = inUse.filter(({ bill }) => bill.deferredSaving > 0).map(({ model }) => model);
  if (deferring.length > 0) actions.push(describeDeferred(deferring));

  return `${capitalise(joinWithAnd(actions))} to save about ${usd(saved)} a month.`;
}
