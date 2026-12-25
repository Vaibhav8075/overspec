import type { Lever } from "./report";
import type { QualityTier } from "./tier";
import type { QualityRequirement, TaskType } from "./workload";

/** Names shown to people, kept together so the form, the report and the emails agree. */
export const TASK_LABELS: Readonly<Record<TaskType, string>> = {
  chat: "Chat",
  classification: "Classification or extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "Q&A over your documents (RAG)",
  agentic: "Agent with several steps",
};

export const QUALITY_LABELS: Readonly<Record<QualityRequirement, { name: string; meaning: string }>> = {
  frontier: { name: "Must stay frontier", meaning: "Mistakes are costly" },
  "good-enough": { name: "Good enough is fine", meaning: "Solid, not the very best" },
  cheapest: { name: "Cheapest that works", meaning: "Simple, or checked later" },
};

export const LEVER_LABELS: Readonly<Record<Lever, { name: string; nothing: string }>> = {
  downgrade: { name: "Cheaper model", nothing: "No cheaper model is worth the move" },
  routing: { name: "Small model for easy requests", nothing: "Too little to gain from a second model" },
  caching: { name: "Prompt caching", nothing: "No repeated input that can be cached" },
  batch: { name: "Batch pricing", nothing: "Nothing that can wait, or no batch discount" },
};

export const TIER_LABELS: Readonly<Record<QualityTier, string>> = {
  frontier: "Frontier",
  strong: "Strong",
  basic: "Basic",
};
