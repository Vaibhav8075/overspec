import type { QualityRequirement, TaskType } from "../domain/workload";
import type { QualityTier } from "../domain/tier";

/**
 * Every number in the engine that is a judgement and not a published price.
 * Kept in one file so the results page and the docs can show them.
 */

/** Which quality tiers satisfy each answer to "how good must it be?". */
export const ACCEPTED_TIERS: Readonly<Record<QualityRequirement, readonly QualityTier[]>> = {
  frontier: ["frontier"],
  "good-enough": ["frontier", "strong"],
  cheapest: ["frontier", "strong", "basic"],
};

/**
 * Share of requests that find the prefix already cached. The rest pay the write
 * price. Caches expire after minutes without use, so 90% suits steady or bursty
 * traffic. A line with only a few requests an hour would do worse than this.
 *
 * The same rate is used for batch jobs that stack with caching. That is on the
 * optimistic side: Anthropic reports 30% to 98% for batches, depending on traffic.
 * https://platform.claude.com/docs/en/build-with-claude/batch-processing
 */
export const CACHE_HIT_RATE = 0.9;

/**
 * Shortest prefix we count as cacheable when the provider publishes no minimum.
 * 1,024 tokens is the minimum OpenAI publishes. Using it elsewhere can only
 * understate the saving, never invent one.
 */
export const ASSUMED_MIN_PREFIX_TOKENS = 1024;

/**
 * Share of requests easy enough for a small model, by task type.
 *
 * Reference point: RouteLLM (Ong et al., ICLR 2025, Tables 1 to 3,
 * https://arxiv.org/abs/2406.18665) measures how many calls must still go to the
 * strong model to keep 80% of its quality lead over the weak one. The best router
 * needed 31% on MT Bench (chat), 70% on MMLU (multiple-choice questions) and 63% on
 * GSM8K (maths), so between 30% and 69% of calls could move.
 *
 * We never go above 30%, the lowest of the three, because those routers were trained
 * on similar data and a team starting out has no such training set. The paper tests
 * none of our other task types directly, so the lower values are our own judgement.
 */
export const EASY_REQUEST_SHARE: Readonly<Record<TaskType, number>> = {
  /** Greetings, thanks and repeat questions are common in chat. */
  chat: 0.3,
  /** Short answers from a fixed list, closest to the multiple-choice benchmark. */
  classification: 0.3,
  /** Short documents are easy, but a missed fact is hard to notice. */
  summarisation: 0.2,
  /** The answer is in the supplied text, but the model must still find it and stay faithful. */
  rag: 0.2,
  /** Boilerplate is easy, but a subtle bug costs more than the tokens saved. */
  code: 0.2,
  /** One wrong step spoils the steps after it, so very little is safe to move. */
  agentic: 0.1,
};

/** Meterline's committed-use discount, applied to the optimised bill and reported separately. */
export const COMMITTED_DISCOUNT = 0.2;

/** Above this monthly saving in USD the verdict is "large". */
export const LARGE_SAVINGS_ABOVE = 1_000;

/** Below this monthly saving in USD the setup is called "efficient". */
export const EFFICIENT_BELOW = 50;
