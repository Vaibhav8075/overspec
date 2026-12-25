# Model tiers

Overspec only recommends a cheaper model if it sits in a high enough quality tier for that kind of task. This file lists every placement and what it rests on. Scores were read on 2026-12-25. The same data lives in `src/lib/catalogue/tiers.ts`, and a test fails if the two disagree.

## What the tiers mean

| Your answer in the form | Tiers we may recommend |
|---|---|
| Must stay frontier | frontier |
| Good enough is fine | frontier, strong |
| Cheapest that works | frontier, strong, basic |

A model with no placement for a task is never recommended for it. That means either it scored too low or there was no score good enough to rely on.

## Rules used everywhere

1. **Scores are taken at medium effort where one is published.** Most of these models can think for longer to score higher, but the thinking is billed as output tokens. Someone who tells us "500 output tokens" is not describing a model running at max effort, so a max-effort score would promise quality they are not paying for. The effort is always named in the evidence.
2. **A score published only at high, xhigh or max effort counts one tier lower than its band, and so does a score whose effort is not stated.** Frontier becomes strong, strong becomes basic, and basic stays basic. The reason is money: cheap tokens do not make a cheap task when the model has to think for a long time. Artificial Analysis publishes what one task of its Intelligence Index costs to run:

   | Model | Effort | Cost per task |
   |---|---|---|
   | GPT-6.1 Terra | medium | $0.20 |
   | Mistral 5 Nano | max | $0.57 |
   | Claude Sonnet 5.6 | medium | $0.74 |
   | GLM-5.3 Flash | max | $0.81 |
   | Mistral 5 Flash | max | $0.97 |
   | DeepSeek V4.1 Flash | high | $1.14 |

   Source: https://artificialanalysis.ai/leaderboards/models. Mistral 5 Nano's input tokens cost about a tenth of Terra's, yet at the effort behind its score a task costs nearly three times as much. Recommending it on that score would show a saving that mostly would not arrive.
3. **Cut-offs sit in gaps between scores**, so that two models with nearly the same result do not end up in different tiers for no reason. Exceptions are marked.
4. **No score, no guess.** If a stand-in was used, the judgement column says so.

## Chat

**Evidence:** Text Arena, where people compare two anonymous answers and pick the better one. The board had 436 models on 24 December 2026.
**Cut-offs:** frontier up to rank 20, strong up to rank 84, basic up to rank 148. The gaps are 20 to 45 and 84 to 103.

| Tier | Model | Evidence | Source | Judgement |
|---|---|---|---|---|
| frontier | GPT-6.3 Astra | Text Arena: rank 1 at max effort | https://arena.ai/leaderboard/chat/text |  |
| frontier | Gemini 4 Carbon | Text Arena: rank 2 at high effort | https://arena.ai/leaderboard/chat/text |  |
| frontier | Gemini 4 Neon | Text Arena: rank 4 at xhigh effort | https://arena.ai/leaderboard/chat/text |  |
| frontier | Claude Fable 5.2 | Text Arena: rank 6 at max effort | https://arena.ai/leaderboard/chat/text |  |
| frontier | Claude Sonnet 5.6 | Text Arena: rank 20 at medium effort | https://arena.ai/leaderboard/chat/text |  |
| frontier | Claude Opus 5.6 | Text Arena: rank 19 at medium effort | https://arena.ai/leaderboard/chat/text |  |
| strong | Gemini Helium | Text Arena: rank 14 at xhigh effort | https://arena.ai/leaderboard/chat/text | The score falls in the frontier band but is published only above medium effort, so it counts one tier lower. |
| strong | GPT-6.2 Sol | Text Arena: rank 66 at max effort | https://arena.ai/leaderboard/chat/text | Frontier on every other task here, but chat voters prefer other models. |
| basic | GLM-5.3 Flash | Text Arena: rank 45, effort not stated | https://arena.ai/leaderboard/chat/text | The score falls in the strong band but its effort is not stated, so it counts one tier lower. |
| basic | GPT-6.1 Terra | Text Arena: rank 48 at max effort | https://arena.ai/leaderboard/chat/text | The score falls in the strong band but is published only above medium effort, so it counts one tier lower. |
| basic | DeepSeek V4 Pro | Text Arena: rank 68 at high effort | https://arena.ai/leaderboard/chat/text | The score falls in the strong band but is published only above medium effort, so it counts one tier lower. |
| basic | Gemini 3.5 Flash-Lite | Text Arena: rank 84, effort not stated | https://arena.ai/leaderboard/chat/text | The score falls in the strong band but its effort is not stated, so it counts one tier lower. |
| basic | Mistral 5 Flash | Text Arena: rank 103 at max effort | https://arena.ai/leaderboard/chat/text |  |
| basic | GPT-6 Luna | Text Arena: rank 111 at max effort | https://arena.ai/leaderboard/chat/text |  |
| basic | DeepSeek V4.1 Flash | Text Arena: rank 118 for its predecessor, V4 Flash | https://arena.ai/leaderboard/chat/text | V4.1 Flash has no Arena rank yet, so the older version stands in for it. |
| basic | Claude Haiku 5.5 | Text Arena: rank 141 at high effort | https://arena.ai/leaderboard/chat/text |  |
| basic | Mistral Large 4 | Text Arena: rank 143, effort not stated | https://arena.ai/leaderboard/chat/text |  |
| basic | Mistral 5 Nano | Text Arena: rank 148 at max effort | https://arena.ai/leaderboard/chat/text |  |

**Judgement:** Arena lists most top models only at high effort, so rule 2 would push almost all of them down. For chat it is therefore waived when a model's medium-effort Intelligence Index is in the frontier band (45 or more, see the next table). Gemini Helium, GPT-6.1 Terra and DeepSeek V4 Pro miss that and drop a tier. Arena does not say what effort it used for GLM-5.3 Flash and Gemini 3.5 Flash-Lite, so they drop too: we cannot promise a quality that may need max effort. They could deserve better, and a rank at a known effort would settle it. Ranks are used rather than ratings because ratings were not readable for every model.
**Not placed:** Muse Spark Open 816B, Qwen3.5 9B (not ranked under these names).

## Classification and extraction

**Evidence:** no current public benchmark tests plain labelling at this level, so two things are combined: the Artificial Analysis Intelligence Index v5.1 as a general measure, and what each provider says its small model is for.
**Cut-offs:** frontier 45 and above, strong 30 to 45, basic 15 to 30. The gaps are 47.9 to 39.9 and 33.5 to 25.9.

| Tier | Model | Evidence | Source | Judgement |
|---|---|---|---|---|
| frontier | GPT-6.3 Astra | Intelligence Index v5.1: 53.7 at medium effort | https://artificialanalysis.ai/models/gpt-6-3-astra |  |
| frontier | Gemini 4 Carbon | Intelligence Index v5.1: 53.5 at medium effort | https://artificialanalysis.ai/models/gemini-4-carbon |  |
| frontier | Gemini 4 Neon | Intelligence Index v5.1: 50.5 at medium effort | https://artificialanalysis.ai/models/gemini-4-neon |  |
| frontier | Claude Fable 5.2 | Intelligence Index v5.1: 53.6 at medium effort | https://artificialanalysis.ai/models/claude-fable-5-2 |  |
| frontier | Claude Sonnet 5.6 | Intelligence Index v5.1: 49.1 at medium effort | https://artificialanalysis.ai/models/claude-sonnet-5-6 |  |
| frontier | Claude Opus 5.6 | Intelligence Index v5.1: 58.9 at medium effort | https://artificialanalysis.ai/models/claude-opus-5-6 |  |
| frontier | GPT-6.2 Sol | Intelligence Index v5.1: 47.9 at medium effort | https://artificialanalysis.ai/models/gpt-6-2-sol |  |
| strong | Gemini Helium | Intelligence Index v5.1: 39.9 at medium effort | https://artificialanalysis.ai/models/gemini-helium |  |
| strong | GPT-6.1 Terra | Intelligence Index v5.1: 33.7 at medium effort | https://artificialanalysis.ai/models/gpt-6-1-terra |  |
| strong | Gemini 3.5 Flash-Lite | Google positions this model for simple data extraction and document parsing | https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite | No index score is published; placed on the provider's documentation alone. |
| strong | Claude Haiku 5.5 | Anthropic lists classification and extraction as what this model is for | https://platform.claude.com/docs/en/models/haiku-5-5/overview | Lifted from basic (index 22.1 at medium effort): the index rewards hard reasoning that labelling does not need. |
| basic | GLM-5.3 Flash | Intelligence Index v5.1: 25.9 at max effort | https://artificialanalysis.ai/models/glm-5-3-flash |  |
| basic | Mistral 5 Flash | Intelligence Index v5.1: 36.7 at max effort | https://artificialanalysis.ai/models/mistral-5-0-flash | The score falls in the strong band but is published only above medium effort, so it counts one tier lower. |
| basic | GPT-6 Luna | Intelligence Index v5.1: 16.3 at medium effort | https://artificialanalysis.ai/models/gpt-6-luna | OpenAI describes it as a model for focused, high-volume work but does not name classification, so it is not lifted. |
| basic | DeepSeek V4.1 Flash | Intelligence Index v5.1: 37.4 at high effort | https://artificialanalysis.ai/models/deepseek-v4-1-flash | The score falls in the strong band but is published only above medium effort, so it counts one tier lower. |
| basic | Mistral Large 4 | Intelligence Index v5.1: 24.4 at high effort | https://artificialanalysis.ai/models/mistral-large-4 |  |
| basic | Mistral 5 Nano | Intelligence Index v5.1: 33.5 at max effort | https://artificialanalysis.ai/models/mistral-5-0-nano | The score falls in the strong band but is published only above medium effort, so it counts one tier lower. |
| basic | Qwen3.5 9B | Together lists document processing and JSON output among its uses | https://www.together.ai/models/qwen3-5-9b | The weakest evidence in this table: no comparable score is published, so test it on your own labels first. |

**Judgement:** this is the table that leans on judgement most. Rule 2 leaves the low-priced Mistral and DeepSeek models at basic. A small model is lifted to strong only when its provider names extraction or classification as its purpose. That is the provider's own claim, not an independent test.
**Not placed:** DeepSeek V4 Pro, Muse Spark Open 816B (no index score and no provider statement about this task).

## Summarisation

**Evidence:** GDP.pdf v1.1, which checks whether a model can work through long professional documents and meet every criterion set for the task. Vectara's hallucination leaderboard (updated 30 November 2026) measures invented facts in summaries directly, so it is used as a second look where it lists the same model.
**Cut-offs on GDP.pdf:** frontier 38% and above, strong 34% to 38%, basic 22% to 34%.

| Tier | Model | Evidence | Source | Judgement |
|---|---|---|---|---|
| frontier | GPT-6.3 Astra | GDP.pdf v1.1: 45.2% at medium effort | https://artificialanalysis.ai/models/gpt-6-3-astra |  |
| frontier | Gemini 4 Carbon | GDP.pdf v1.1: 38.0% at medium effort | https://artificialanalysis.ai/models/gemini-4-carbon |  |
| frontier | Gemini 4 Neon | GDP.pdf v1.1: 43.2% at medium effort | https://artificialanalysis.ai/models/gemini-4-neon |  |
| frontier | Claude Fable 5.2 | GDP.pdf v1.1: 40.4% at medium effort | https://artificialanalysis.ai/models/claude-fable-5-2 |  |
| frontier | Claude Sonnet 5.6 | GDP.pdf v1.1: 40.2% at medium effort | https://artificialanalysis.ai/models/claude-sonnet-5-6 |  |
| frontier | Gemini Helium | GDP.pdf v1.1: 42.0% at medium effort | https://artificialanalysis.ai/models/gemini-helium |  |
| frontier | Claude Opus 5.6 | GDP.pdf v1.1: 41.0% at medium effort | https://artificialanalysis.ai/models/claude-opus-5-6 |  |
| frontier | GPT-6.1 Terra | GDP.pdf v1.1: 41.8% at medium effort | https://artificialanalysis.ai/models/gpt-6-1-terra |  |
| frontier | GPT-6.2 Sol | GDP.pdf v1.1: 41.2% at medium effort | https://artificialanalysis.ai/models/gpt-6-2-sol |  |
| strong | Mistral 5 Flash | GDP.pdf v1.1: 47.8% at max effort | https://artificialanalysis.ai/models/mistral-5-0-flash | The score falls in the frontier band but is published only above medium effort, so it counts one tier lower. |
| strong | Mistral 5 Nano | GDP.pdf v1.1: 45.6% at max effort | https://artificialanalysis.ai/models/mistral-5-0-nano | The score falls in the frontier band but is published only above medium effort, so it counts one tier lower. |
| basic | GLM-5.3 Flash | GDP.pdf v1.1: 30.8% at max effort | https://artificialanalysis.ai/models/glm-5-3-flash | Vectara measured a low 8.5% hallucination rate, but this is not lifted: the document score is basic even at max effort. |
| basic | DeepSeek V4 Pro | Vectara hallucination rate: 8.6% | https://github.com/vectara/hallucination-leaderboard | The board does not say which V4 Pro build it tested, so this stays at basic. |
| basic | Gemini 3.5 Flash-Lite | AA-LCR v1.1: 76.0%, effort not stated | https://artificialanalysis.ai/models/gemini-3-5-flash-lite | No GDP.pdf score is published, so a long-document reasoning score is used instead and the tier is kept at basic. |
| basic | GPT-6 Luna | GDP.pdf v1.1: 26.6% at medium effort | https://artificialanalysis.ai/models/gpt-6-luna |  |
| basic | DeepSeek V4.1 Flash | GDP.pdf v1.1: 35.0% at high effort | https://artificialanalysis.ai/models/deepseek-v4-1-flash | The score falls in the strong band but is published only above medium effort, so it counts one tier lower. |
| basic | Claude Haiku 5.5 | GDP.pdf v1.1: 22.8% at medium effort | https://artificialanalysis.ai/models/claude-haiku-5-5 |  |
| basic | Mistral Large 4 | GDP.pdf v1.1: 23.0% at medium effort | https://artificialanalysis.ai/models/mistral-large-4 |  |
| basic | Muse Spark Open 816B | GDP.pdf v1.1: 29.2% at xhigh effort | https://artificialanalysis.ai/models/muse-spark-open |  |

**Judgement:** Vectara would be the better single source, but it has not tested most models released since October. It lists earlier builds of several of them (for example 4.2% for DeepSeek V4.1 Flash), which are not counted here as evidence for the current build. GLM-5.3 Flash (8.5%) and DeepSeek V4 Pro (8.6%) are listed, but neither is lifted above basic. On that board larger models often do worse than small ones, so a frontier placement here means "handles long, demanding documents", not "invents the least".
**Not placed:** Qwen3.5 9B.

## Code generation

**Evidence:** FrontierCode-AA 2.0: real changes to open-source projects, graded on whether a maintainer could merge them.
**Cut-offs:** frontier 36% and above, strong 20% to 36%, basic 10% to 20%.

| Tier | Model | Evidence | Source | Judgement |
|---|---|---|---|---|
| frontier | GPT-6.3 Astra | FrontierCode-AA 2.0: 44.8% at medium effort | https://artificialanalysis.ai/models/gpt-6-3-astra |  |
| frontier | Gemini 4 Carbon | FrontierCode-AA 2.0: 39.5% at medium effort | https://artificialanalysis.ai/models/gemini-4-carbon |  |
| frontier | Gemini 4 Neon | FrontierCode-AA 2.0: 36.9% at medium effort | https://artificialanalysis.ai/models/gemini-4-neon |  |
| frontier | Claude Fable 5.2 | FrontierCode-AA 2.0: 41.3% at medium effort | https://artificialanalysis.ai/models/claude-fable-5-2 |  |
| frontier | Claude Sonnet 5.6 | FrontierCode-AA 2.0: 48.2% at medium effort | https://artificialanalysis.ai/models/claude-sonnet-5-6 |  |
| frontier | Claude Opus 5.6 | FrontierCode-AA 2.0: 52.9% at medium effort | https://artificialanalysis.ai/models/claude-opus-5-6 |  |
| frontier | GPT-6.2 Sol | FrontierCode-AA 2.0: 41.4% at medium effort | https://artificialanalysis.ai/models/gpt-6-2-sol |  |
| strong | Gemini Helium | FrontierCode-AA 2.0: 23.8% at medium effort | https://artificialanalysis.ai/models/gemini-helium |  |
| strong | GPT-6.1 Terra | FrontierCode-AA 2.0: 34.5% at medium effort | https://artificialanalysis.ai/models/gpt-6-1-terra | Just under the frontier line; its Terminal-Bench score is well below the frontier group, which settles it. |
| basic | GLM-5.3 Flash | FrontierCode-AA 2.0: 17.2% at max effort | https://artificialanalysis.ai/models/glm-5-3-flash |  |
| basic | DeepSeek V4 Pro | FrontierCode-AA 2.0: 16.7% at high effort | https://artificialanalysis.ai/models/deepseek-v4-pro |  |
| basic | Mistral 5 Flash | FrontierCode-AA 2.0: 24.9% at max effort | https://artificialanalysis.ai/models/mistral-5-0-flash | The score falls in the strong band but is published only above medium effort, so it counts one tier lower. |
| basic | GPT-6 Luna | FrontierCode-AA 2.0: 12.8% at medium effort | https://artificialanalysis.ai/models/gpt-6-luna |  |
| basic | DeepSeek V4.1 Flash | FrontierCode-AA 2.0: 26.9% at high effort | https://artificialanalysis.ai/models/deepseek-v4-1-flash | The score falls in the strong band but is published only above medium effort, so it counts one tier lower. |
| basic | Claude Haiku 5.5 | FrontierCode-AA 2.0: 16.1% at medium effort | https://artificialanalysis.ai/models/claude-haiku-5-5 |  |
| basic | Mistral Large 4 | FrontierCode-AA 2.0: 13.3% at medium effort | https://artificialanalysis.ai/models/mistral-large-4 |  |
| basic | Mistral 5 Nano | FrontierCode-AA 2.0: 28.2% at max effort | https://artificialanalysis.ai/models/mistral-5-0-nano | The score falls in the strong band but is published only above medium effort, so it counts one tier lower. |

**Judgement:** the frontier line falls in a small gap (36.9% to 34.5%), so GPT-6.1 Terra is a close call. Its Terminal-Bench score, 31.8% against 52% or more for the frontier group, decided it.
**Not placed:** Gemini 3.5 Flash-Lite, Muse Spark Open 816B, Qwen3.5 9B (below 10%, or no score).

## RAG and Q&A

**Evidence:** GDP.pdf v1.1 decides the tier, because its answers must be grounded in a supplied document, which is what RAG does. AA-Omniscience is a second check for the frontier tier only: it adds points for correct facts and takes them away for wrong ones.
**Cut-offs:** frontier needs GDP.pdf of 38% or more **and** Omniscience of 30 or more. Strong is GDP.pdf 34% to 38%. Basic is 22% to 34%. A model with the document score but not the Omniscience score falls in the strong band.

| Tier | Model | Evidence | Source | Judgement |
|---|---|---|---|---|
| frontier | GPT-6.3 Astra | GDP.pdf v1.1: 45.2%, AA-Omniscience: 40.6, both at medium effort | https://artificialanalysis.ai/models/gpt-6-3-astra |  |
| frontier | Gemini 4 Carbon | GDP.pdf v1.1: 38.0%, AA-Omniscience: 46.8, both at medium effort | https://artificialanalysis.ai/models/gemini-4-carbon |  |
| frontier | Gemini 4 Neon | GDP.pdf v1.1: 43.2%, AA-Omniscience: 51.1, both at medium effort | https://artificialanalysis.ai/models/gemini-4-neon |  |
| frontier | Claude Fable 5.2 | GDP.pdf v1.1: 40.4%, AA-Omniscience: 63.5, both at medium effort | https://artificialanalysis.ai/models/claude-fable-5-2 |  |
| frontier | Claude Sonnet 5.6 | GDP.pdf v1.1: 40.2%, AA-Omniscience: 56.8, both at medium effort | https://artificialanalysis.ai/models/claude-sonnet-5-6 |  |
| frontier | Gemini Helium | GDP.pdf v1.1: 42.0%, AA-Omniscience: 43.5, both at medium effort | https://artificialanalysis.ai/models/gemini-helium |  |
| frontier | Claude Opus 5.6 | GDP.pdf v1.1: 41.0%, AA-Omniscience: 65.1, both at medium effort | https://artificialanalysis.ai/models/claude-opus-5-6 |  |
| frontier | GPT-6.2 Sol | GDP.pdf v1.1: 41.2%, AA-Omniscience: 34.2, both at medium effort | https://artificialanalysis.ai/models/gpt-6-2-sol |  |
| strong | GPT-6.1 Terra | GDP.pdf v1.1: 41.8%, AA-Omniscience: 26.6, both at medium effort | https://artificialanalysis.ai/models/gpt-6-1-terra | Its document score is frontier level, but its factual reliability score is below every model in the frontier group. |
| basic | GLM-5.3 Flash | GDP.pdf v1.1: 30.8% at max effort | https://artificialanalysis.ai/models/glm-5-3-flash |  |
| basic | DeepSeek V4 Pro | AA-LCR v1.1: 79.3% at high effort | https://artificialanalysis.ai/models/deepseek-v4-pro | No GDP.pdf score is published, so a long-document reasoning score is used instead and the tier is kept at basic. |
| basic | Gemini 3.5 Flash-Lite | AA-LCR v1.1: 76.0%, effort not stated | https://artificialanalysis.ai/models/gemini-3-5-flash-lite | No GDP.pdf score is published, so a long-document reasoning score is used instead and the tier is kept at basic. |
| basic | Mistral 5 Flash | GDP.pdf v1.1: 47.8%, AA-Omniscience: 8.2, both at max effort | https://artificialanalysis.ai/models/mistral-5-0-flash | The score falls in the strong band but is published only above medium effort, so it counts one tier lower. |
| basic | GPT-6 Luna | GDP.pdf v1.1: 26.6% at medium effort | https://artificialanalysis.ai/models/gpt-6-luna |  |
| basic | DeepSeek V4.1 Flash | GDP.pdf v1.1: 35.0% at high effort | https://artificialanalysis.ai/models/deepseek-v4-1-flash | The score falls in the strong band but is published only above medium effort, so it counts one tier lower. |
| basic | Claude Haiku 5.5 | GDP.pdf v1.1: 22.8% at medium effort | https://artificialanalysis.ai/models/claude-haiku-5-5 |  |
| basic | Mistral Large 4 | GDP.pdf v1.1: 23.0% at medium effort | https://artificialanalysis.ai/models/mistral-large-4 |  |
| basic | Mistral 5 Nano | GDP.pdf v1.1: 45.6%, AA-Omniscience: 5.5, both at max effort | https://artificialanalysis.ai/models/mistral-5-0-nano | The score falls in the strong band but is published only above medium effort, so it counts one tier lower. |
| basic | Muse Spark Open 816B | GDP.pdf v1.1: 29.2% at xhigh effort | https://artificialanalysis.ai/models/muse-spark-open |  |

**Judgement:** Omniscience is asked without any documents, so it is not a RAG test. It is used only as a sign of how far a model can be trusted on facts when retrieval finds nothing useful.
**Not placed:** Qwen3.5 9B.

## Agentic and multi-step

**Evidence:** Terminal-Bench 4.1: multi-step jobs in a real terminal, passed or failed by automated checks.
**Cut-offs:** frontier 50% and above, strong 39% to 50%, basic 15% to 39%.

| Tier | Model | Evidence | Source | Judgement |
|---|---|---|---|---|
| frontier | GPT-6.3 Astra | Terminal-Bench 4.1: 60.6% at medium effort | https://artificialanalysis.ai/models/gpt-6-3-astra |  |
| frontier | Gemini 4 Carbon | Terminal-Bench 4.1: 61.6% at medium effort | https://artificialanalysis.ai/models/gemini-4-carbon |  |
| frontier | Gemini 4 Neon | Terminal-Bench 4.1: 55.1% at medium effort | https://artificialanalysis.ai/models/gemini-4-neon |  |
| frontier | Claude Fable 5.2 | Terminal-Bench 4.1: 55.6% at medium effort | https://artificialanalysis.ai/models/claude-fable-5-2 |  |
| frontier | Claude Sonnet 5.6 | Terminal-Bench 4.1: 52.0% at medium effort | https://artificialanalysis.ai/models/claude-sonnet-5-6 |  |
| frontier | Claude Opus 5.6 | Terminal-Bench 4.1: 66.2% at medium effort | https://artificialanalysis.ai/models/claude-opus-5-6 |  |
| frontier | GPT-6.2 Sol | Terminal-Bench 4.1: 53.5% at medium effort | https://artificialanalysis.ai/models/gpt-6-2-sol |  |
| strong | Gemini Helium | Terminal-Bench 4.1: 39.4% at medium effort | https://artificialanalysis.ai/models/gemini-helium |  |
| strong | DeepSeek V4.1 Flash | Terminal-Bench 4.1: 54.5% at high effort | https://artificialanalysis.ai/models/deepseek-v4-1-flash | The score falls in the frontier band but is published only above medium effort, so it counts one tier lower. |
| basic | GLM-5.3 Flash | Terminal-Bench 4.1: 32.8% at max effort | https://artificialanalysis.ai/models/glm-5-3-flash |  |
| basic | GPT-6.1 Terra | Terminal-Bench 4.1: 31.8% at medium effort | https://artificialanalysis.ai/models/gpt-6-1-terra |  |
| basic | Mistral 5 Flash | Terminal-Bench 4.1: 44.4% at max effort | https://artificialanalysis.ai/models/mistral-5-0-flash | The score falls in the strong band but is published only above medium effort, so it counts one tier lower. |
| basic | Claude Haiku 5.5 | Terminal-Bench 4.1: 15.2% at medium effort | https://artificialanalysis.ai/models/claude-haiku-5-5 |  |
| basic | Mistral Large 4 | Terminal-Bench 4.1: 22.7% at medium effort | https://artificialanalysis.ai/models/mistral-large-4 |  |
| basic | Mistral 5 Nano | Terminal-Bench 4.1: 33.8% at max effort | https://artificialanalysis.ai/models/mistral-5-0-nano |  |

**Judgement:** the strong line is set at the top of the 39.4% to 33.8% gap on purpose. DeepSeek V4.1 Flash scores in the frontier band at high effort, so it is strong here. Errors add up over many steps, so a wrong downgrade costs more here than in any other task.
**Not placed:** GPT-6 Luna, Gemini 3.5 Flash-Lite, DeepSeek V4 Pro, Muse Spark Open 816B, Qwen3.5 9B (below 15% at medium or high effort, or almost no passes).

## Limits

- **A benchmark is not your workload.** Treat a recommendation as a model worth testing on your own examples, not as a promise of equal quality.
- **Differences of a few points mean little.** GDP.pdf has 100 tasks and Terminal-Bench 66, so models close to a line could fall on either side in another run.
- **Token counts change between models.** We price a new model with the token counts you typed. A reasoning model may write more, and tokenisers split the same text differently.
- **Sources have different dates,** from 30 November to 25 December 2026, and all of them keep changing.
- **Older models are not placed.** You can select them as your current model, but we never recommend moving to one.

What each Artificial Analysis benchmark measures: https://artificialanalysis.ai/methodology/intelligence-benchmarking
