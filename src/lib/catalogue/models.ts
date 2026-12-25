import type { Model } from "../domain/model";

const CHECKED_ON = "2026-12-25";

const OPENAI = "https://developers.openai.com/api/docs/pricing";
const OPENAI_MODELS = "https://developers.openai.com/api/docs/models";
const OPENAI_BATCH = "https://developers.openai.com/api/docs/guides/batch";
const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE = "https://ai.google.dev/gemini-api/docs/pricing";
const GOOGLE_CACHING = "https://ai.google.dev/gemini-api/docs/caching";
const MISTRAL = "https://docs.mistral.ai/inference/pricing";
const MISTRAL_BATCH = "https://docs.mistral.ai/inference/batch-processing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing";
const TOGETHER = "https://www.together.ai/pricing";

type Prices = Pick<Model, "id" | "name" | "size" | "inputPrice" | "outputPrice"> &
  Partial<Pick<Model, "note" | "legacy" | "longPrompt" | "contextTokens">> & {
    cacheRead?: number;
    /** Shortest prefix the provider caches for this model. */
    minPrefix?: number;
  };

/** OpenAI: cache writes cost 1.25x input; the batch table also halves cached input. */
function openai({ cacheRead, ...model }: Prices): Model {
  return {
    ...model,
    provider: "OpenAI",
    ...(cacheRead !== undefined && {
      caching: { readPrice: cacheRead, writePrice: model.inputPrice * 1.25, minPrefixTokens: 1024, source: OPENAI },
    }),
    deferred: { kind: "batch", multiplier: 0.5, stacksWithCache: true, source: OPENAI },
    source: OPENAI,
    checkedOn: CHECKED_ON,
  };
}

/**
 * OpenAI models that teams launched on and have not left. Prices come from each
 * model's own page. Before GPT-5.6 there was no charge for writing to the cache,
 * and nothing on these pages says batch stacks with cached input, so it is not assumed.
 */
function olderOpenai({ cacheRead, cacheWrite, ...model }: Prices & { cacheRead: number; cacheWrite?: number }): Model {
  const page = `${OPENAI_MODELS}/${model.id}`;
  return {
    ...model,
    provider: "OpenAI",
    legacy: true,
    caching: { readPrice: cacheRead, writePrice: cacheWrite ?? model.inputPrice, source: page },
    deferred: { kind: "batch", multiplier: 0.5, stacksWithCache: false, source: OPENAI_BATCH },
    source: page,
    checkedOn: CHECKED_ON,
  };
}

/** Anthropic: 5-minute cache writes cost 1.25x input, and batch stacks with caching. */
function anthropic({ cacheRead, minPrefix = 512, ...model }: Prices): Model {
  return {
    ...model,
    provider: "Anthropic",
    ...(cacheRead !== undefined && {
      caching: { readPrice: cacheRead, writePrice: model.inputPrice * 1.25, minPrefixTokens: minPrefix, source: ANTHROPIC },
    }),
    deferred: { kind: "batch", multiplier: 0.5, stacksWithCache: true, source: ANTHROPIC },
    source: ANTHROPIC,
    checkedOn: CHECKED_ON,
  };
}

/**
 * Google: caching is implicit, with no write surcharge until 12 January 2027.
 * Models with a published minimum prefix also keep the full cache discount in batch.
 */
function google({ cacheRead, minPrefix, ...model }: Prices): Model {
  return {
    ...model,
    provider: "Google",
    ...(cacheRead !== undefined && {
      caching: { readPrice: cacheRead, writePrice: model.inputPrice, ...(minPrefix !== undefined && { minPrefixTokens: minPrefix }), source: minPrefix === undefined ? GOOGLE : GOOGLE_CACHING },
    }),
    deferred: { kind: "batch", multiplier: 0.5, stacksWithCache: minPrefix !== undefined, source: GOOGLE },
    source: GOOGLE,
    checkedOn: CHECKED_ON,
  };
}

function mistral({ cacheRead, ...model }: Prices): Model {
  return {
    ...model,
    provider: "Mistral",
    ...(cacheRead !== undefined && {
      caching: { readPrice: cacheRead, writePrice: model.inputPrice, minPrefixTokens: 64, source: MISTRAL },
    }),
    deferred: { kind: "batch", multiplier: 0.5, stacksWithCache: false, source: MISTRAL_BATCH },
    source: MISTRAL,
    checkedOn: CHECKED_ON,
  };
}

/** DeepSeek has no batch API. Listed at peak rates; work that can wait runs off-peak at half price. */
function deepseek({ cacheRead, ...model }: Prices): Model {
  return {
    ...model,
    provider: "DeepSeek",
    ...(cacheRead !== undefined && {
      caching: { readPrice: cacheRead, writePrice: model.inputPrice, source: DEEPSEEK },
    }),
    deferred: { kind: "off-peak", multiplier: 0.5, stacksWithCache: true, source: DEEPSEEK },
    note: "Priced at peak rates, so real bills are often lower: off-peak hours cost half.",
    source: DEEPSEEK,
    checkedOn: CHECKED_ON,
  };
}

/** Together: open-weight models. Its batch API gives no discount on chat models. */
function together({ cacheRead, ...model }: Prices): Model {
  return {
    ...model,
    provider: "Together AI",
    ...(cacheRead !== undefined && {
      caching: { readPrice: cacheRead, writePrice: model.inputPrice, source: TOGETHER },
    }),
    source: TOGETHER,
    checkedOn: CHECKED_ON,
  };
}

const SHUTDOWN_NOTE = "OpenAI shuts this model down on 14 January 2027, so a move is needed anyway.";
const GEMINI_4_NOTE = "From 12 January 2027 Google charges 1.25x input for cache writes, which will trim the caching saving.";
/** OpenAI bills the whole request at these rates once its input passes 272,000 tokens. */
const OPENAI_LONG_PROMPT = { aboveTokens: 272_000, inputMultiplier: 2, outputMultiplier: 1.5 };

/** List prices in USD per million tokens, standard speed and global routing. */
export const MODELS: readonly Model[] = [
  openai({ id: "gpt-6.3-astra", name: "GPT-6.3 Astra", size: "flagship", inputPrice: 8, outputPrice: 40, cacheRead: 0.4, longPrompt: OPENAI_LONG_PROMPT }),
  openai({ id: "gpt-6.2-sol", name: "GPT-6.2 Sol", size: "mid", inputPrice: 2, outputPrice: 10, cacheRead: 0.1, longPrompt: OPENAI_LONG_PROMPT }),
  openai({ id: "gpt-6.1-terra", name: "GPT-6.1 Terra", size: "mid", inputPrice: 1, outputPrice: 5, cacheRead: 0.05, longPrompt: OPENAI_LONG_PROMPT }),
  openai({ id: "gpt-6-luna", name: "GPT-6 Luna", size: "small", inputPrice: 0.1, outputPrice: 0.5, cacheRead: 0.01, longPrompt: OPENAI_LONG_PROMPT }),
  olderOpenai({ id: "gpt-5.6-sol", name: "GPT-5.6 Sol", size: "flagship", inputPrice: 5, outputPrice: 30, cacheRead: 0.5, cacheWrite: 6.25, longPrompt: OPENAI_LONG_PROMPT }),
  olderOpenai({ id: "gpt-5.5", name: "GPT-5.5", size: "flagship", inputPrice: 5, outputPrice: 30, cacheRead: 0.5, longPrompt: OPENAI_LONG_PROMPT }),
  olderOpenai({ id: "gpt-5.4", name: "GPT-5.4", size: "flagship", inputPrice: 2.5, outputPrice: 15, cacheRead: 0.25, longPrompt: OPENAI_LONG_PROMPT }),
  olderOpenai({ id: "gpt-5.4-mini", name: "GPT-5.4 mini", size: "small", inputPrice: 0.75, outputPrice: 4.5, cacheRead: 0.075 }),
  olderOpenai({ id: "gpt-4.1", name: "GPT-4.1", size: "flagship", inputPrice: 2, outputPrice: 8, cacheRead: 0.5, note: SHUTDOWN_NOTE }),
  olderOpenai({ id: "gpt-4.1-mini", name: "GPT-4.1 mini", size: "small", inputPrice: 0.4, outputPrice: 1.6, cacheRead: 0.1, note: SHUTDOWN_NOTE }),
  olderOpenai({ id: "gpt-4o", name: "GPT-4o", size: "flagship", inputPrice: 2.5, outputPrice: 10, cacheRead: 1.25, note: SHUTDOWN_NOTE }),
  olderOpenai({ id: "gpt-4o-mini", name: "GPT-4o mini", size: "small", inputPrice: 0.15, outputPrice: 0.6, cacheRead: 0.075, note: SHUTDOWN_NOTE }),

  anthropic({ id: "claude-fable-5-2", name: "Claude Fable 5.2", size: "flagship", inputPrice: 8, outputPrice: 40, cacheRead: 0.2 }),
  anthropic({ id: "claude-opus-5-6", name: "Claude Opus 5.6", size: "flagship", inputPrice: 4, outputPrice: 20, cacheRead: 0.2 }),
  anthropic({ id: "claude-sonnet-5-6", name: "Claude Sonnet 5.6", size: "mid", inputPrice: 2, outputPrice: 10, cacheRead: 0.1 }),
  anthropic({ id: "claude-haiku-5-5", name: "Claude Haiku 5.5", size: "small", inputPrice: 0.1, outputPrice: 0.5, cacheRead: 0.01, longPrompt: { aboveTokens: 100_000, inputMultiplier: 5, outputMultiplier: 5 } }),
  anthropic({ id: "claude-opus-5", name: "Claude Opus 5", size: "flagship", inputPrice: 5, outputPrice: 25, cacheRead: 0.5, legacy: true }),
  anthropic({ id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6", size: "mid", inputPrice: 3, outputPrice: 15, cacheRead: 0.3, minPrefix: 1024, legacy: true }),
  anthropic({ id: "claude-haiku-4-5", name: "Claude Haiku 4.5", size: "small", inputPrice: 1, outputPrice: 5, cacheRead: 0.1, minPrefix: 4096, legacy: true }),

  google({ id: "gemini-4-carbon", name: "Gemini 4 Carbon", size: "flagship", inputPrice: 4, outputPrice: 20, cacheRead: 0.2, minPrefix: 4096, note: GEMINI_4_NOTE }),
  google({ id: "gemini-4-neon", name: "Gemini 4 Neon", size: "mid", inputPrice: 3, outputPrice: 15, cacheRead: 0.15, minPrefix: 4096, note: GEMINI_4_NOTE }),
  google({ id: "gemini-helium", name: "Gemini Helium", size: "mid", inputPrice: 1.5, outputPrice: 7.5, cacheRead: 0.075, minPrefix: 4096, note: GEMINI_4_NOTE }),
  google({ id: "gemini-3.5-flash-lite", name: "Gemini 3.5 Flash-Lite", size: "small", inputPrice: 0.3, outputPrice: 2.5, cacheRead: 0.03, note: "Holding a cache open also costs $1 per million tokens per hour, which is not included here." }),
  google({ id: "gemini-3.8-flash", name: "Gemini 3.8 Flash", size: "mid", inputPrice: 1.5, outputPrice: 7.5, cacheRead: 0.15, minPrefix: 4096, legacy: true, note: "Priced at the rate from 1 January 2027. Until then Google charges half." }),

  mistral({ id: "mistral-large-4", name: "Mistral Large 4", size: "flagship", inputPrice: 0.7, outputPrice: 2.1, cacheRead: 0.07 }),
  mistral({ id: "mistral-5-flash", name: "Mistral 5 Flash", size: "mid", inputPrice: 0.21, outputPrice: 0.6, cacheRead: 0.025 }),
  mistral({ id: "mistral-5-nano", name: "Mistral 5 Nano", size: "small", inputPrice: 0.105, outputPrice: 0.3, cacheRead: 0.0125 }),

  deepseek({ id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", size: "flagship", inputPrice: 1.32, outputPrice: 3.96, cacheRead: 0.044 }),
  deepseek({ id: "deepseek-flash", name: "DeepSeek V4.1 Flash", size: "small", inputPrice: 0.3, outputPrice: 1.2, cacheRead: 0.006 }),

  together({ id: "together/muse-spark-open", name: "Muse Spark Open 816B", size: "flagship", inputPrice: 1.25, outputPrice: 4.25, cacheRead: 0.15 }),
  together({ id: "together/glm-5.3-flash", name: "GLM-5.3 Flash", size: "mid", inputPrice: 0.15, outputPrice: 0.5, cacheRead: 0.03 }),
  together({ id: "together/qwen3.5-9b", name: "Qwen3.5 9B", size: "small", inputPrice: 0.17, outputPrice: 0.25, contextTokens: 262_144 }),
];
