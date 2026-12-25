import type { Model } from "../domain/model";

const CHECKED_ON = "2026-12-25";

const OPENAI = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL = "https://docs.mistral.ai/inference/pricing";
const MISTRAL_BATCH = "https://docs.mistral.ai/inference/batch-processing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing";
const TOGETHER = "https://www.together.ai/pricing";

type Prices = Pick<Model, "id" | "name" | "size" | "inputPrice" | "outputPrice"> &
  Partial<Pick<Model, "note" | "legacy">> & { cacheRead?: number };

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

/** Anthropic: 5-minute cache writes cost 1.25x input, and batch stacks with caching. */
function anthropic({ cacheRead, ...model }: Prices): Model {
  return {
    ...model,
    provider: "Anthropic",
    ...(cacheRead !== undefined && {
      caching: { readPrice: cacheRead, writePrice: model.inputPrice * 1.25, source: ANTHROPIC },
    }),
    deferred: { kind: "batch", multiplier: 0.5, stacksWithCache: true, source: ANTHROPIC },
    source: ANTHROPIC,
    checkedOn: CHECKED_ON,
  };
}

/** Google: caching is implicit, with no write surcharge until 12 January 2027. */
function google({ cacheRead, ...model }: Prices): Model {
  return {
    ...model,
    provider: "Google",
    ...(cacheRead !== undefined && {
      caching: { readPrice: cacheRead, writePrice: model.inputPrice, source: GOOGLE },
    }),
    deferred: { kind: "batch", multiplier: 0.5, stacksWithCache: false, source: GOOGLE },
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

const LONG_PROMPT_NOTE = "Requests over 272,000 input tokens cost more than the price used here.";

/** List prices in USD per million tokens, standard speed and global routing. */
export const MODELS: readonly Model[] = [
  openai({ id: "gpt-6.3-astra", name: "GPT-6.3 Astra", size: "flagship", inputPrice: 8, outputPrice: 40, cacheRead: 0.4, note: LONG_PROMPT_NOTE }),
  openai({ id: "gpt-6.2-sol", name: "GPT-6.2 Sol", size: "mid", inputPrice: 2, outputPrice: 10, cacheRead: 0.1, note: LONG_PROMPT_NOTE }),
  openai({ id: "gpt-6.1-terra", name: "GPT-6.1 Terra", size: "mid", inputPrice: 1, outputPrice: 5, cacheRead: 0.05, note: LONG_PROMPT_NOTE }),
  openai({ id: "gpt-6-luna", name: "GPT-6 Luna", size: "small", inputPrice: 0.1, outputPrice: 0.5, cacheRead: 0.01, note: LONG_PROMPT_NOTE }),

  anthropic({ id: "claude-fable-5-2", name: "Claude Fable 5.2", size: "flagship", inputPrice: 8, outputPrice: 40, cacheRead: 0.2 }),
  anthropic({ id: "claude-opus-5-6", name: "Claude Opus 5.6", size: "flagship", inputPrice: 4, outputPrice: 20, cacheRead: 0.2 }),
  anthropic({ id: "claude-sonnet-5-6", name: "Claude Sonnet 5.6", size: "mid", inputPrice: 2, outputPrice: 10, cacheRead: 0.1 }),
  anthropic({ id: "claude-haiku-5-5", name: "Claude Haiku 5.5", size: "small", inputPrice: 0.1, outputPrice: 0.5, cacheRead: 0.01, note: "Prompts over 100,000 tokens cost five times the price used here." }),
  anthropic({ id: "claude-opus-5", name: "Claude Opus 5", size: "flagship", inputPrice: 5, outputPrice: 25, cacheRead: 0.5, legacy: true }),
  anthropic({ id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6", size: "mid", inputPrice: 3, outputPrice: 15, cacheRead: 0.3, legacy: true }),
  anthropic({ id: "claude-haiku-4-5", name: "Claude Haiku 4.5", size: "small", inputPrice: 1, outputPrice: 5, cacheRead: 0.1, legacy: true }),

  google({ id: "gemini-4-carbon", name: "Gemini 4 Carbon", size: "flagship", inputPrice: 4, outputPrice: 20, cacheRead: 0.2 }),
  google({ id: "gemini-4-neon", name: "Gemini 4 Neon", size: "mid", inputPrice: 3, outputPrice: 15, cacheRead: 0.15 }),
  google({ id: "gemini-helium", name: "Gemini Helium", size: "mid", inputPrice: 1.5, outputPrice: 7.5, cacheRead: 0.075 }),
  google({ id: "gemini-3.5-flash-lite", name: "Gemini 3.5 Flash-Lite", size: "small", inputPrice: 0.3, outputPrice: 2.5, cacheRead: 0.03 }),

  mistral({ id: "mistral-large-4", name: "Mistral Large 4", size: "flagship", inputPrice: 0.7, outputPrice: 2.1, cacheRead: 0.07 }),
  mistral({ id: "mistral-5-flash", name: "Mistral 5 Flash", size: "mid", inputPrice: 0.21, outputPrice: 0.6, cacheRead: 0.025 }),
  mistral({ id: "mistral-5-nano", name: "Mistral 5 Nano", size: "small", inputPrice: 0.105, outputPrice: 0.3, cacheRead: 0.0125 }),

  deepseek({ id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", size: "flagship", inputPrice: 1.32, outputPrice: 3.96, cacheRead: 0.044 }),
  deepseek({ id: "deepseek-flash", name: "DeepSeek V4.1 Flash", size: "small", inputPrice: 0.3, outputPrice: 1.2, cacheRead: 0.006 }),

  together({ id: "together/muse-spark-open", name: "Muse Spark Open 816B", size: "flagship", inputPrice: 1.25, outputPrice: 4.25, cacheRead: 0.15 }),
  together({ id: "together/glm-5.3-flash", name: "GLM-5.3 Flash", size: "mid", inputPrice: 0.15, outputPrice: 0.5, cacheRead: 0.03 }),
  together({ id: "together/qwen3.5-9b", name: "Qwen3.5 9B", size: "small", inputPrice: 0.17, outputPrice: 0.25 }),
];
