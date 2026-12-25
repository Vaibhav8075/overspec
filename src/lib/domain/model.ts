import { z } from "zod";

const usdPerMillionTokens = z.number().min(0);
const officialPage = z.url({ protocol: /^https$/ });

/** What a provider charges for a prompt prefix it has already seen. */
export const cachePricingSchema = z.object({
  readPrice: usdPerMillionTokens,
  /** Price of storing the prefix. Equal to `inputPrice` where writes carry no surcharge. */
  writePrice: usdPerMillionTokens,
  /** Shortest prefix the provider will cache, where it publishes one. */
  minPrefixTokens: z.number().int().min(0).optional(),
  source: officialPage,
});

/** The discount for work that can wait: a batch API, or an off-peak rate. */
export const deferredPricingSchema = z.object({
  kind: z.enum(["batch", "off-peak"]),
  /** 0.5 means half price. */
  multiplier: z.number().gt(0).lt(1),
  /** True only where the provider documents that this stacks with cached-input prices. */
  stacksWithCache: z.boolean(),
  source: officialPage,
});

/** Some providers charge the whole request more once its input passes a threshold. */
export const longPromptSchema = z.object({
  aboveTokens: z.number().int().positive(),
  /** Applies to fresh input, cache reads and cache writes. */
  inputMultiplier: z.number().min(1),
  outputMultiplier: z.number().min(1),
});

/**
 * One model with its list prices. `source` and `checkedOn` are required so that
 * no price can enter the catalogue without a page to verify it against.
 */
export const modelSchema = z.object({
  id: z.string().min(1),
  provider: z.string().min(1),
  name: z.string().min(1),
  size: z.enum(["flagship", "mid", "small"]),
  inputPrice: usdPerMillionTokens,
  outputPrice: usdPerMillionTokens,
  /** Absent when the provider publishes no cached-input price for this model. */
  caching: cachePricingSchema.optional(),
  /** Absent when the provider gives no discount for work that can wait. */
  deferred: deferredPricingSchema.optional(),
  longPrompt: longPromptSchema.optional(),
  /** Longest request the model accepts, recorded where it is short enough to matter. */
  contextTokens: z.number().int().positive().optional(),
  /** Older model: users may be on it today, but it is never recommended. */
  legacy: z.boolean().optional(),
  /** A pricing condition the user should know about, in one sentence. */
  note: z.string().min(1).optional(),
  source: officialPage,
  checkedOn: z.iso.date(),
});

export type Model = z.infer<typeof modelSchema>;
export type CachePricing = z.infer<typeof cachePricingSchema>;
export type DeferredPricing = z.infer<typeof deferredPricingSchema>;
