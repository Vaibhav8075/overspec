import type { QualityTier, TierPlacement, TierTable } from "../domain/tier";
import type { TaskType } from "../domain/workload";

/*
 * Placements and their evidence. MODEL_TIERS.md explains the cut-offs and the
 * reasoning; scores were read on 2026-12-25. Two rules apply throughout:
 *
 * 1. The medium-effort score is used where one is published. High and max effort
 *    spend many more output tokens than the user told us about.
 * 2. A score published only at high, xhigh or max effort counts one tier lower than its
 *    band, and so does a score whose effort is not stated. At high effort a cheap model stops being cheap per task. Arena ranks most
 *    models only at high effort, so for chat this is waived when the model's medium-effort
 *    Intelligence Index is in the frontier band (45 or more).
 */

const AA = "https://artificialanalysis.ai/models";
const ARENA = "https://arena.ai/leaderboard/chat/text";
const VECTARA = "https://github.com/vectara/hallucination-leaderboard";

/** Artificial Analysis page for each model id. */
const AA_PAGES: Record<string, string> = {
  "gpt-6.3-astra": `${AA}/gpt-6-3-astra`,
  "gpt-6.2-sol": `${AA}/gpt-6-2-sol`,
  "gpt-6.1-terra": `${AA}/gpt-6-1-terra`,
  "gpt-6-luna": `${AA}/gpt-6-luna`,
  "claude-fable-5-2": `${AA}/claude-fable-5-2`,
  "claude-opus-5-6": `${AA}/claude-opus-5-6`,
  "claude-sonnet-5-6": `${AA}/claude-sonnet-5-6`,
  "claude-haiku-5-5": `${AA}/claude-haiku-5-5`,
  "gemini-4-carbon": `${AA}/gemini-4-carbon`,
  "gemini-4-neon": `${AA}/gemini-4-neon`,
  "gemini-helium": `${AA}/gemini-helium`,
  "gemini-3.5-flash-lite": `${AA}/gemini-3-5-flash-lite`,
  "mistral-large-4": `${AA}/mistral-large-4`,
  "mistral-5-flash": `${AA}/mistral-5-0-flash`,
  "mistral-5-nano": `${AA}/mistral-5-0-nano`,
  "deepseek-v4-pro": `${AA}/deepseek-v4-pro`,
  "deepseek-flash": `${AA}/deepseek-v4-1-flash`,
  "together/muse-spark-open": `${AA}/muse-spark-open`,
  "together/glm-5.3-flash": `${AA}/glm-5-3-flash`,
};

type Row = [modelId: string, tier: QualityTier, evidence: string, judgement?: string, source?: string];

const UNSTATED =
  "The score falls in the strong band but its effort is not stated, so it counts one tier lower.";

/** Rule 2 applied: the band the score falls in, and why the tier is lower. */
function lowered(band: QualityTier): string {
  return `The score falls in the ${band} band but is published only above medium effort, so it counts one tier lower.`;
}

const CHAT: Row[] = [
  ["gpt-6.3-astra", "frontier", "Text Arena: rank 1 at max effort"],
  ["gemini-4-carbon", "frontier", "Text Arena: rank 2 at high effort"],
  ["gemini-4-neon", "frontier", "Text Arena: rank 4 at xhigh effort"],
  ["claude-fable-5-2", "frontier", "Text Arena: rank 6 at max effort"],
  ["claude-sonnet-5-6", "frontier", "Text Arena: rank 20 at medium effort"],
  ["gemini-helium", "strong", "Text Arena: rank 14 at xhigh effort", lowered("frontier")],
  ["claude-opus-5-6", "frontier", "Text Arena: rank 19 at medium effort"],
  ["together/glm-5.3-flash", "basic", "Text Arena: rank 45, effort not stated", UNSTATED],
  ["gpt-6.1-terra", "basic", "Text Arena: rank 48 at max effort", lowered("strong")],
  ["gpt-6.2-sol", "strong", "Text Arena: rank 66 at max effort", "Frontier on every other task here, but chat voters prefer other models."],
  ["deepseek-v4-pro", "basic", "Text Arena: rank 68 at high effort", lowered("strong")],
  ["gemini-3.5-flash-lite", "basic", "Text Arena: rank 84, effort not stated", UNSTATED],
  ["mistral-5-flash", "basic", "Text Arena: rank 103 at max effort"],
  ["gpt-6-luna", "basic", "Text Arena: rank 111 at max effort"],
  ["deepseek-flash", "basic", "Text Arena: rank 118 for its predecessor, V4 Flash", "V4.1 Flash has no Arena rank yet, so the older version stands in for it."],
  ["claude-haiku-5-5", "basic", "Text Arena: rank 141 at high effort"],
  ["mistral-large-4", "basic", "Text Arena: rank 143, effort not stated"],
  ["mistral-5-nano", "basic", "Text Arena: rank 148 at max effort"],
];

const CODE: Row[] = [
  ["claude-opus-5-6", "frontier", "FrontierCode-AA 2.0: 52.9% at medium effort"],
  ["claude-sonnet-5-6", "frontier", "FrontierCode-AA 2.0: 48.2% at medium effort"],
  ["gpt-6.3-astra", "frontier", "FrontierCode-AA 2.0: 44.8% at medium effort"],
  ["gpt-6.2-sol", "frontier", "FrontierCode-AA 2.0: 41.4% at medium effort"],
  ["claude-fable-5-2", "frontier", "FrontierCode-AA 2.0: 41.3% at medium effort"],
  ["gemini-4-carbon", "frontier", "FrontierCode-AA 2.0: 39.5% at medium effort"],
  ["gemini-4-neon", "frontier", "FrontierCode-AA 2.0: 36.9% at medium effort"],
  ["gpt-6.1-terra", "strong", "FrontierCode-AA 2.0: 34.5% at medium effort", "Just under the frontier line; its Terminal-Bench score is well below the frontier group, which settles it."],
  ["mistral-5-nano", "basic", "FrontierCode-AA 2.0: 28.2% at max effort", lowered("strong")],
  ["deepseek-flash", "basic", "FrontierCode-AA 2.0: 26.9% at high effort", lowered("strong")],
  ["mistral-5-flash", "basic", "FrontierCode-AA 2.0: 24.9% at max effort", lowered("strong")],
  ["gemini-helium", "strong", "FrontierCode-AA 2.0: 23.8% at medium effort"],
  ["together/glm-5.3-flash", "basic", "FrontierCode-AA 2.0: 17.2% at max effort"],
  ["deepseek-v4-pro", "basic", "FrontierCode-AA 2.0: 16.7% at high effort"],
  ["claude-haiku-5-5", "basic", "FrontierCode-AA 2.0: 16.1% at medium effort"],
  ["mistral-large-4", "basic", "FrontierCode-AA 2.0: 13.3% at medium effort"],
  ["gpt-6-luna", "basic", "FrontierCode-AA 2.0: 12.8% at medium effort"],
];

const AGENTIC: Row[] = [
  ["claude-opus-5-6", "frontier", "Terminal-Bench 4.1: 66.2% at medium effort"],
  ["gemini-4-carbon", "frontier", "Terminal-Bench 4.1: 61.6% at medium effort"],
  ["gpt-6.3-astra", "frontier", "Terminal-Bench 4.1: 60.6% at medium effort"],
  ["claude-fable-5-2", "frontier", "Terminal-Bench 4.1: 55.6% at medium effort"],
  ["gemini-4-neon", "frontier", "Terminal-Bench 4.1: 55.1% at medium effort"],
  ["gpt-6.2-sol", "frontier", "Terminal-Bench 4.1: 53.5% at medium effort"],
  ["claude-sonnet-5-6", "frontier", "Terminal-Bench 4.1: 52.0% at medium effort"],
  ["deepseek-flash", "strong", "Terminal-Bench 4.1: 54.5% at high effort", lowered("frontier")],
  ["mistral-5-flash", "basic", "Terminal-Bench 4.1: 44.4% at max effort", lowered("strong")],
  ["gemini-helium", "strong", "Terminal-Bench 4.1: 39.4% at medium effort"],
  ["mistral-5-nano", "basic", "Terminal-Bench 4.1: 33.8% at max effort"],
  ["together/glm-5.3-flash", "basic", "Terminal-Bench 4.1: 32.8% at max effort"],
  ["gpt-6.1-terra", "basic", "Terminal-Bench 4.1: 31.8% at medium effort"],
  ["mistral-large-4", "basic", "Terminal-Bench 4.1: 22.7% at medium effort"],
  ["claude-haiku-5-5", "basic", "Terminal-Bench 4.1: 15.2% at medium effort"],
];

const LCR_ONLY = "No GDP.pdf score is published, so a long-document reasoning score is used instead and the tier is kept at basic.";

const RAG: Row[] = [
  ["gpt-6.3-astra", "frontier", "GDP.pdf v1.1: 45.2%, AA-Omniscience: 40.6, both at medium effort"],
  ["gemini-4-neon", "frontier", "GDP.pdf v1.1: 43.2%, AA-Omniscience: 51.1, both at medium effort"],
  ["gemini-helium", "frontier", "GDP.pdf v1.1: 42.0%, AA-Omniscience: 43.5, both at medium effort"],
  ["gpt-6.2-sol", "frontier", "GDP.pdf v1.1: 41.2%, AA-Omniscience: 34.2, both at medium effort"],
  ["claude-opus-5-6", "frontier", "GDP.pdf v1.1: 41.0%, AA-Omniscience: 65.1, both at medium effort"],
  ["claude-fable-5-2", "frontier", "GDP.pdf v1.1: 40.4%, AA-Omniscience: 63.5, both at medium effort"],
  ["claude-sonnet-5-6", "frontier", "GDP.pdf v1.1: 40.2%, AA-Omniscience: 56.8, both at medium effort"],
  ["gemini-4-carbon", "frontier", "GDP.pdf v1.1: 38.0%, AA-Omniscience: 46.8, both at medium effort"],
  ["gpt-6.1-terra", "strong", "GDP.pdf v1.1: 41.8%, AA-Omniscience: 26.6, both at medium effort", "Its document score is frontier level, but its factual reliability score is below every model in the frontier group."],
  ["mistral-5-flash", "basic", "GDP.pdf v1.1: 47.8%, AA-Omniscience: 8.2, both at max effort", lowered("strong")],
  ["mistral-5-nano", "basic", "GDP.pdf v1.1: 45.6%, AA-Omniscience: 5.5, both at max effort", lowered("strong")],
  ["deepseek-flash", "basic", "GDP.pdf v1.1: 35.0% at high effort", lowered("strong")],
  ["together/glm-5.3-flash", "basic", "GDP.pdf v1.1: 30.8% at max effort"],
  ["together/muse-spark-open", "basic", "GDP.pdf v1.1: 29.2% at xhigh effort"],
  ["gpt-6-luna", "basic", "GDP.pdf v1.1: 26.6% at medium effort"],
  ["mistral-large-4", "basic", "GDP.pdf v1.1: 23.0% at medium effort"],
  ["claude-haiku-5-5", "basic", "GDP.pdf v1.1: 22.8% at medium effort"],
  ["deepseek-v4-pro", "basic", "AA-LCR v1.1: 79.3% at high effort", LCR_ONLY],
  ["gemini-3.5-flash-lite", "basic", "AA-LCR v1.1: 76.0%, effort not stated", LCR_ONLY],
];

const SUMMARISATION: Row[] = [
  ["gpt-6.3-astra", "frontier", "GDP.pdf v1.1: 45.2% at medium effort"],
  ["gemini-4-neon", "frontier", "GDP.pdf v1.1: 43.2% at medium effort"],
  ["gemini-helium", "frontier", "GDP.pdf v1.1: 42.0% at medium effort"],
  ["gpt-6.1-terra", "frontier", "GDP.pdf v1.1: 41.8% at medium effort"],
  ["gpt-6.2-sol", "frontier", "GDP.pdf v1.1: 41.2% at medium effort"],
  ["claude-opus-5-6", "frontier", "GDP.pdf v1.1: 41.0% at medium effort"],
  ["claude-fable-5-2", "frontier", "GDP.pdf v1.1: 40.4% at medium effort"],
  ["claude-sonnet-5-6", "frontier", "GDP.pdf v1.1: 40.2% at medium effort"],
  ["gemini-4-carbon", "frontier", "GDP.pdf v1.1: 38.0% at medium effort"],
  ["mistral-5-flash", "strong", "GDP.pdf v1.1: 47.8% at max effort", lowered("frontier")],
  ["mistral-5-nano", "strong", "GDP.pdf v1.1: 45.6% at max effort", lowered("frontier")],
  ["deepseek-flash", "basic", "GDP.pdf v1.1: 35.0% at high effort", lowered("strong")],
  ["together/glm-5.3-flash", "basic", "GDP.pdf v1.1: 30.8% at max effort", "Vectara measured a low 8.5% hallucination rate, but this is not lifted: the document score is basic even at max effort."],
  ["deepseek-v4-pro", "basic", "Vectara hallucination rate: 8.6%", "The board does not say which V4 Pro build it tested, so this stays at basic.", VECTARA],
  ["together/muse-spark-open", "basic", "GDP.pdf v1.1: 29.2% at xhigh effort"],
  ["gpt-6-luna", "basic", "GDP.pdf v1.1: 26.6% at medium effort"],
  ["mistral-large-4", "basic", "GDP.pdf v1.1: 23.0% at medium effort"],
  ["claude-haiku-5-5", "basic", "GDP.pdf v1.1: 22.8% at medium effort"],
  ["gemini-3.5-flash-lite", "basic", "AA-LCR v1.1: 76.0%, effort not stated", LCR_ONLY],
];

const CLASSIFICATION: Row[] = [
  ["claude-opus-5-6", "frontier", "Intelligence Index v5.1: 58.9 at medium effort"],
  ["gpt-6.3-astra", "frontier", "Intelligence Index v5.1: 53.7 at medium effort"],
  ["claude-fable-5-2", "frontier", "Intelligence Index v5.1: 53.6 at medium effort"],
  ["gemini-4-carbon", "frontier", "Intelligence Index v5.1: 53.5 at medium effort"],
  ["gemini-4-neon", "frontier", "Intelligence Index v5.1: 50.5 at medium effort"],
  ["claude-sonnet-5-6", "frontier", "Intelligence Index v5.1: 49.1 at medium effort"],
  ["gpt-6.2-sol", "frontier", "Intelligence Index v5.1: 47.9 at medium effort"],
  ["gemini-helium", "strong", "Intelligence Index v5.1: 39.9 at medium effort"],
  ["deepseek-flash", "basic", "Intelligence Index v5.1: 37.4 at high effort", lowered("strong")],
  ["mistral-5-flash", "basic", "Intelligence Index v5.1: 36.7 at max effort", lowered("strong")],
  ["gpt-6.1-terra", "strong", "Intelligence Index v5.1: 33.7 at medium effort"],
  ["mistral-5-nano", "basic", "Intelligence Index v5.1: 33.5 at max effort", lowered("strong")],
  [
    "claude-haiku-5-5",
    "strong",
    "Anthropic lists classification and extraction as what this model is for",
    "Lifted from basic (index 22.1 at medium effort): the index rewards hard reasoning that labelling does not need.",
    "https://platform.claude.com/docs/en/models/haiku-5-5/overview",
  ],
  [
    "gemini-3.5-flash-lite",
    "strong",
    "Google positions this model for simple data extraction and document parsing",
    "No index score is published; placed on the provider's documentation alone.",
    "https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite",
  ],
  ["together/glm-5.3-flash", "basic", "Intelligence Index v5.1: 25.9 at max effort"],
  ["mistral-large-4", "basic", "Intelligence Index v5.1: 24.4 at high effort"],
  [
    "gpt-6-luna",
    "basic",
    "Intelligence Index v5.1: 16.3 at medium effort",
    "OpenAI describes it as a model for focused, high-volume work but does not name classification, so it is not lifted.",
  ],
  [
    "together/qwen3.5-9b",
    "basic",
    "Together lists document processing and JSON output among its uses",
    "The weakest evidence in this table: no comparable score is published, so test it on your own labels first.",
    "https://www.together.ai/models/qwen3-5-9b",
  ],
];

/** Default source when a row does not name its own. */
function defaultSource(task: TaskType, modelId: string): string {
  if (task === "chat") return ARENA;
  const page = AA_PAGES[modelId];
  if (!page) throw new Error(`No evidence page recorded for "${modelId}" (${task})`);
  return page;
}

const ROWS: Record<TaskType, Row[]> = {
  chat: CHAT,
  classification: CLASSIFICATION,
  summarisation: SUMMARISATION,
  code: CODE,
  rag: RAG,
  agentic: AGENTIC,
};

function buildTable(): TierTable {
  const table: Record<string, Partial<Record<TaskType, TierPlacement>>> = {};
  for (const task of Object.keys(ROWS) as TaskType[]) {
    for (const [modelId, tier, evidence, judgement, source] of ROWS[task]) {
      const placement: TierPlacement = { tier, evidence, source: source ?? defaultSource(task, modelId) };
      if (judgement) placement.judgement = judgement;
      (table[modelId] ??= {})[task] = placement;
    }
  }
  return table;
}

/** Placements by model id, then task type. A missing entry means "do not recommend". */
export const MODEL_TIERS: TierTable = buildTable();
