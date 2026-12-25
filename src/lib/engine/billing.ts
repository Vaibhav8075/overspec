import type { Model } from "../domain/model";
import type { WorkloadLine } from "../domain/workload";
import { ASSUMED_MIN_PREFIX_TOKENS, CACHE_HIT_RATE } from "./assumptions";
import { lineCost, pricedFor, TOKENS_PER_PRICE_UNIT } from "./baseline";

/** Monthly USD for one line on one model, split so each discount can be credited. */
export interface Bill {
  /** Every token at the plain list price. */
  list: number;
  cachingSaving: number;
  /** Saved by batch or off-peak rates, after caching. */
  deferredSaving: number;
  /** list - cachingSaving - deferredSaving */
  total: number;
}

/** What caching would save if every request used it. Zero when it does not apply or does not pay. */
function fullCachingSaving(line: WorkloadLine, listed: Model): number {
  const model = pricedFor(listed, line.inputTokens);
  if (!model.caching) return 0;
  const { readPrice, writePrice, minPrefixTokens = ASSUMED_MIN_PREFIX_TOKENS } = model.caching;

  const prefixTokens = Math.round(line.inputTokens * line.repeatedPrefixShare);
  if (prefixTokens < minPrefixTokens) return 0;

  const averagePrice = CACHE_HIT_RATE * readPrice + (1 - CACHE_HIT_RATE) * writePrice;
  const prefixMillions = (prefixTokens * line.requestsPerMonth) / TOKENS_PER_PRICE_UNIT;
  return Math.max(0, prefixMillions * (model.inputPrice - averagePrice));
}

/** Prices a line on a model with caching and the batch or off-peak rate used wherever they pay. */
export function billLine(line: WorkloadLine, model: Model): Bill {
  const list = lineCost(line, model).total;
  const fullCaching = fullCachingSaving(line, model);
  const cachedCost = list - fullCaching;

  // Requests that cannot wait are always cached. For those that can wait, decide
  // what they would save per month if the whole line could wait, then scale down.
  let waitingUsesCache = true;
  let fullDeferred = 0;
  if (model.deferred) {
    const { multiplier, stacksWithCache } = model.deferred;
    if (stacksWithCache) {
      fullDeferred = cachedCost * (1 - multiplier);
    } else if (list * multiplier < cachedCost) {
      // Only one discount is allowed and the deferred price is the better one.
      waitingUsesCache = false;
      fullDeferred = list * (1 - multiplier);
    }
  }

  const cachedShare = waitingUsesCache ? 1 : 1 - line.batchableShare;
  const cachingSaving = fullCaching * cachedShare;
  const deferredSaving = fullDeferred * line.batchableShare;
  return { list, cachingSaving, deferredSaving, total: list - cachingSaving - deferredSaving };
}

/** The bill when `share` of requests goes to a second model. Costs scale with the request count. */
export function splitBill(main: Bill, second: Bill, share: number): Bill {
  const mix = (a: number, b: number) => (1 - share) * a + share * b;
  return {
    list: mix(main.list, second.list),
    cachingSaving: mix(main.cachingSaving, second.cachingSaving),
    deferredSaving: mix(main.deferredSaving, second.deferredSaving),
    total: mix(main.total, second.total),
  };
}
