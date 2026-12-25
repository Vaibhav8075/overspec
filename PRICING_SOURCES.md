# Pricing sources

Every price the engine uses, in USD, with the official page it came from and the day it was read. `src/lib/catalogue/sources.test.ts` fails if a price in the code is missing here or differs.

Two lines need explaining. "Batch" is the price of the same tokens sent through the provider's batch API. "Off-peak" is DeepSeek's equivalent for work that can wait.

Not modelled anywhere: free tiers, faster or slower service tiers, regional surcharges, tool fees, tax and negotiated discounts.

## Meterline

- Committed capacity: 20% off list price. This is the assumption set in the assignment brief, not a published price. The app labels it as an assumption and keeps it out of the headline savings.

## OpenAI

- GPT-6.3 Astra: input $8.00 / output $40.00 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Prompt caching (GPT-6.3 Astra): write $10.00 / read $0.40 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Long prompts (GPT-6.3 Astra, over 272,000 input tokens): input $16.00 / output $60.00 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Long prompts, caching (GPT-6.3 Astra, over 272,000 input tokens): write $20.00 / read $0.80 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Batch (GPT-6.3 Astra): input $4.00 / output $20.00 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- GPT-6.2 Sol: input $2.00 / output $10.00 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Prompt caching (GPT-6.2 Sol): write $2.50 / read $0.10 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Long prompts (GPT-6.2 Sol, over 272,000 input tokens): input $4.00 / output $15.00 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Long prompts, caching (GPT-6.2 Sol, over 272,000 input tokens): write $5.00 / read $0.20 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Batch (GPT-6.2 Sol): input $1.00 / output $5.00 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- GPT-6.1 Terra: input $1.00 / output $5.00 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Prompt caching (GPT-6.1 Terra): write $1.25 / read $0.05 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Long prompts (GPT-6.1 Terra, over 272,000 input tokens): input $2.00 / output $7.50 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Long prompts, caching (GPT-6.1 Terra, over 272,000 input tokens): write $2.50 / read $0.10 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Batch (GPT-6.1 Terra): input $0.50 / output $2.50 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Prompt caching (GPT-6 Luna): write $0.125 / read $0.01 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Long prompts (GPT-6 Luna, over 272,000 input tokens): input $0.20 / output $0.75 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Long prompts, caching (GPT-6 Luna, over 272,000 input tokens): write $0.25 / read $0.02 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- Batch (GPT-6 Luna): input $0.05 / output $0.25 per 1M tokens -- https://developers.openai.com/api/docs/pricing -- checked 2026-12-25
- GPT-5.6 Sol: input $5.00 / output $30.00 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-5.6-sol -- checked 2026-12-25
- Prompt caching (GPT-5.6 Sol): write $6.25 / read $0.50 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-5.6-sol -- checked 2026-12-25
- Long prompts (GPT-5.6 Sol, over 272,000 input tokens): input $10.00 / output $45.00 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-5.6-sol -- checked 2026-12-25
- Long prompts, caching (GPT-5.6 Sol, over 272,000 input tokens): write $12.50 / read $1.00 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-5.6-sol -- checked 2026-12-25
- Batch (GPT-5.6 Sol): input $2.50 / output $15.00 per 1M tokens -- https://developers.openai.com/api/docs/guides/batch -- checked 2026-12-25
- GPT-5.5: input $5.00 / output $30.00 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-5.5 -- checked 2026-12-25
- Prompt caching (GPT-5.5): write $5.00 / read $0.50 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-5.5 -- checked 2026-12-25
- Long prompts (GPT-5.5, over 272,000 input tokens): input $10.00 / output $45.00 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-5.5 -- checked 2026-12-25
- Long prompts, caching (GPT-5.5, over 272,000 input tokens): write $10.00 / read $1.00 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-5.5 -- checked 2026-12-25
- Batch (GPT-5.5): input $2.50 / output $15.00 per 1M tokens -- https://developers.openai.com/api/docs/guides/batch -- checked 2026-12-25
- GPT-5.4: input $2.50 / output $15.00 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-5.4 -- checked 2026-12-25
- Prompt caching (GPT-5.4): write $2.50 / read $0.25 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-5.4 -- checked 2026-12-25
- Long prompts (GPT-5.4, over 272,000 input tokens): input $5.00 / output $22.50 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-5.4 -- checked 2026-12-25
- Long prompts, caching (GPT-5.4, over 272,000 input tokens): write $5.00 / read $0.50 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-5.4 -- checked 2026-12-25
- Batch (GPT-5.4): input $1.25 / output $7.50 per 1M tokens -- https://developers.openai.com/api/docs/guides/batch -- checked 2026-12-25
- GPT-5.4 mini: input $0.75 / output $4.50 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-5.4-mini -- checked 2026-12-25
- Prompt caching (GPT-5.4 mini): write $0.75 / read $0.075 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-5.4-mini -- checked 2026-12-25
- Batch (GPT-5.4 mini): input $0.375 / output $2.25 per 1M tokens -- https://developers.openai.com/api/docs/guides/batch -- checked 2026-12-25
- GPT-4.1: input $2.00 / output $8.00 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-4.1 -- checked 2026-12-25
- Prompt caching (GPT-4.1): write $2.00 / read $0.50 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-4.1 -- checked 2026-12-25
- Batch (GPT-4.1): input $1.00 / output $4.00 per 1M tokens -- https://developers.openai.com/api/docs/guides/batch -- checked 2026-12-25
- GPT-4.1 mini: input $0.40 / output $1.60 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-4.1-mini -- checked 2026-12-25
- Prompt caching (GPT-4.1 mini): write $0.40 / read $0.10 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-4.1-mini -- checked 2026-12-25
- Batch (GPT-4.1 mini): input $0.20 / output $0.80 per 1M tokens -- https://developers.openai.com/api/docs/guides/batch -- checked 2026-12-25
- GPT-4o: input $2.50 / output $10.00 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-4o -- checked 2026-12-25
- Prompt caching (GPT-4o): write $2.50 / read $1.25 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-4o -- checked 2026-12-25
- Batch (GPT-4o): input $1.25 / output $5.00 per 1M tokens -- https://developers.openai.com/api/docs/guides/batch -- checked 2026-12-25
- GPT-4o mini: input $0.15 / output $0.60 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-4o-mini -- checked 2026-12-25
- Prompt caching (GPT-4o mini): write $0.15 / read $0.075 per 1M tokens -- https://developers.openai.com/api/docs/models/gpt-4o-mini -- checked 2026-12-25
- Batch (GPT-4o mini): input $0.075 / output $0.30 per 1M tokens -- https://developers.openai.com/api/docs/guides/batch -- checked 2026-12-25

Notes:

- Standard speed, short context, global routing. A request with more than 272,000 input tokens is billed at the long-prompt rates for all of its tokens. For GPT-5.6 Sol, GPT-5.5 and GPT-5.4 the pages give the 2x input and 1.5x output rates but do not mention cached tokens, so the long-prompt caching prices for those three are our assumption that they follow the input rate.
- Cache writes are the 30-minute kind, at 1.25x input. The 12-hour kind costs 2.5x and is not modelled. Models older than GPT-5.6 have no write charge, so their write price equals input. Caching rules: https://developers.openai.com/api/docs/guides/prompt-caching
- For the four current models the batch price list also halves cached input, so both discounts are applied together. The pages for older models do not say that, so Overspec does not combine them there.
- GPT-4.1, GPT-4.1 mini, GPT-4o and GPT-4o mini shut down on 14 January 2027: https://developers.openai.com/api/docs/deprecations
- GPT-5 and GPT-5 mini are left out because their pages say they have already been shut down.

## Anthropic

- Claude Fable 5.2: input $8.00 / output $40.00 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Prompt caching (Claude Fable 5.2): write $10.00 / read $0.20 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Batch (Claude Fable 5.2): input $4.00 / output $20.00 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Claude Opus 5.6: input $4.00 / output $20.00 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Prompt caching (Claude Opus 5.6): write $5.00 / read $0.20 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Batch (Claude Opus 5.6): input $2.00 / output $10.00 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Claude Sonnet 5.6: input $2.00 / output $10.00 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Prompt caching (Claude Sonnet 5.6): write $2.50 / read $0.10 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Batch (Claude Sonnet 5.6): input $1.00 / output $5.00 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Prompt caching (Claude Haiku 5.5): write $0.125 / read $0.01 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Long prompts (Claude Haiku 5.5, over 100,000 input tokens): input $0.50 / output $2.50 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Long prompts, caching (Claude Haiku 5.5, over 100,000 input tokens): write $0.625 / read $0.05 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Batch (Claude Haiku 5.5): input $0.05 / output $0.25 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Claude Opus 5: input $5.00 / output $25.00 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Prompt caching (Claude Opus 5): write $6.25 / read $0.50 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Batch (Claude Opus 5): input $2.50 / output $12.50 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Claude Sonnet 4.6: input $3.00 / output $15.00 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Prompt caching (Claude Sonnet 4.6): write $3.75 / read $0.30 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Batch (Claude Sonnet 4.6): input $1.50 / output $7.50 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Claude Haiku 4.5: input $1.00 / output $5.00 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Prompt caching (Claude Haiku 4.5): write $1.25 / read $0.10 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25
- Batch (Claude Haiku 4.5): input $0.50 / output $2.50 per 1M tokens -- https://platform.claude.com/docs/en/about-claude/pricing -- checked 2026-12-25

Notes:

- Cache writes are the 5-minute kind, at 1.25x input. One-hour writes cost 2x and are not modelled.
- Anthropic states that batch and caching discounts combine, so both are applied.
- Claude Haiku 5.5 charges five times as much for everything in a request whose prompt is over 100,000 tokens. The other current Claude models have no such step.
- Shortest prompt that can be cached (512, 1,024 or 4,096 tokens depending on the model): https://platform.claude.com/docs/en/build-with-claude/prompt-caching

## Google

- Gemini 4 Carbon: input $4.00 / output $20.00 per 1M tokens -- https://ai.google.dev/gemini-api/docs/pricing -- checked 2026-12-25
- Prompt caching (Gemini 4 Carbon): write $4.00 / read $0.20 per 1M tokens -- https://ai.google.dev/gemini-api/docs/caching -- checked 2026-12-25
- Batch (Gemini 4 Carbon): input $2.00 / output $10.00 per 1M tokens -- https://ai.google.dev/gemini-api/docs/pricing -- checked 2026-12-25
- Gemini 4 Neon: input $3.00 / output $15.00 per 1M tokens -- https://ai.google.dev/gemini-api/docs/pricing -- checked 2026-12-25
- Prompt caching (Gemini 4 Neon): write $3.00 / read $0.15 per 1M tokens -- https://ai.google.dev/gemini-api/docs/caching -- checked 2026-12-25
- Batch (Gemini 4 Neon): input $1.50 / output $7.50 per 1M tokens -- https://ai.google.dev/gemini-api/docs/pricing -- checked 2026-12-25
- Gemini Helium: input $1.50 / output $7.50 per 1M tokens -- https://ai.google.dev/gemini-api/docs/pricing -- checked 2026-12-25
- Prompt caching (Gemini Helium): write $1.50 / read $0.075 per 1M tokens -- https://ai.google.dev/gemini-api/docs/caching -- checked 2026-12-25
- Batch (Gemini Helium): input $0.75 / output $3.75 per 1M tokens -- https://ai.google.dev/gemini-api/docs/pricing -- checked 2026-12-25
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 per 1M tokens -- https://ai.google.dev/gemini-api/docs/pricing -- checked 2026-12-25
- Prompt caching (Gemini 3.5 Flash-Lite): write $0.30 / read $0.03 per 1M tokens -- https://ai.google.dev/gemini-api/docs/pricing -- checked 2026-12-25
- Batch (Gemini 3.5 Flash-Lite): input $0.15 / output $1.25 per 1M tokens -- https://ai.google.dev/gemini-api/docs/pricing -- checked 2026-12-25
- Gemini 3.8 Flash: input $1.50 / output $7.50 per 1M tokens -- https://ai.google.dev/gemini-api/docs/pricing -- checked 2026-12-25
- Prompt caching (Gemini 3.8 Flash): write $1.50 / read $0.15 per 1M tokens -- https://ai.google.dev/gemini-api/docs/caching -- checked 2026-12-25
- Batch (Gemini 3.8 Flash): input $0.75 / output $3.75 per 1M tokens -- https://ai.google.dev/gemini-api/docs/pricing -- checked 2026-12-25

Notes:

- Writing to the cache is free today. **From 12 January 2027 it will cost 1.25x input on Gemini 4 models**, so the write prices above must be updated then.
- Gemini 4 models and Gemini 3.8 Flash keep their full cache discount in batch jobs, and need a prefix of at least 4,096 tokens. Google does not list Flash-Lite in that table, so the two discounts are not combined for it.
- Gemini 3.8 Flash is entered at its price from 1 January 2027. Until 31 December 2026 it costs half: $0.75 input, $3.75 output, $0.075 cached.
- Gemini 3.5 Flash-Lite also charges $1.00 per 1M cached tokens per hour of storage, which is not modelled.

## Mistral

- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens -- https://docs.mistral.ai/inference/pricing -- checked 2026-12-25
- Prompt caching (Mistral Large 4): write $0.70 / read $0.07 per 1M tokens -- https://docs.mistral.ai/inference/pricing -- checked 2026-12-25
- Batch (Mistral Large 4): input $0.35 / output $1.05 per 1M tokens -- https://docs.mistral.ai/inference/batch-processing -- checked 2026-12-25
- Mistral 5 Flash: input $0.21 / output $0.60 per 1M tokens -- https://docs.mistral.ai/inference/pricing -- checked 2026-12-25
- Prompt caching (Mistral 5 Flash): write $0.21 / read $0.025 per 1M tokens -- https://docs.mistral.ai/inference/pricing -- checked 2026-12-25
- Batch (Mistral 5 Flash): input $0.105 / output $0.30 per 1M tokens -- https://docs.mistral.ai/inference/batch-processing -- checked 2026-12-25
- Mistral 5 Nano: input $0.105 / output $0.30 per 1M tokens -- https://docs.mistral.ai/inference/pricing -- checked 2026-12-25
- Prompt caching (Mistral 5 Nano): write $0.105 / read $0.0125 per 1M tokens -- https://docs.mistral.ai/inference/pricing -- checked 2026-12-25
- Batch (Mistral 5 Nano): input $0.0525 / output $0.15 per 1M tokens -- https://docs.mistral.ai/inference/batch-processing -- checked 2026-12-25

Notes:

- Global endpoints. Regional processing adds 10%.
- No write charge is published, so the write price equals input. Prefixes shorter than 64 tokens are never cached: https://docs.mistral.ai/inference/conversations/advanced/prompt-caching
- The batch page gives a 50% discount but does not mention cached tokens, so the two are not combined.

## DeepSeek

- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens -- https://api-docs.deepseek.com/quick_start/pricing -- checked 2026-12-25
- Prompt caching (DeepSeek V4 Pro): write $1.32 / read $0.044 per 1M tokens -- https://api-docs.deepseek.com/quick_start/pricing -- checked 2026-12-25
- Off-peak (DeepSeek V4 Pro): input $0.66 / output $1.98 per 1M tokens -- https://api-docs.deepseek.com/quick_start/pricing -- checked 2026-12-25
- DeepSeek V4.1 Flash: input $0.30 / output $1.20 per 1M tokens -- https://api-docs.deepseek.com/quick_start/pricing -- checked 2026-12-25
- Prompt caching (DeepSeek V4.1 Flash): write $0.30 / read $0.006 per 1M tokens -- https://api-docs.deepseek.com/quick_start/pricing -- checked 2026-12-25
- Off-peak (DeepSeek V4.1 Flash): input $0.15 / output $0.60 per 1M tokens -- https://api-docs.deepseek.com/quick_start/pricing -- checked 2026-12-25

Notes:

- DeepSeek charges twice as much at peak times (01:00-04:00 and 06:00-10:00 UTC on Chinese working days). Overspec uses the **peak** price, so it never shows DeepSeek as cheaper than it might turn out to be.
- There is no batch API. Work that can wait is priced at the off-peak rate, which is half of peak for input, cached input and output.
- DeepSeek sells two chat models, not three, so there is no mid-tier entry. V4.1 Flash is filed as the small one.

## Together AI

- Muse Spark Open 816B: input $1.25 / output $4.25 per 1M tokens -- https://www.together.ai/pricing -- checked 2026-12-25
- Prompt caching (Muse Spark Open 816B): write $1.25 / read $0.15 per 1M tokens -- https://www.together.ai/pricing -- checked 2026-12-25
- GLM-5.3 Flash: input $0.15 / output $0.50 per 1M tokens -- https://www.together.ai/pricing -- checked 2026-12-25
- Prompt caching (GLM-5.3 Flash): write $0.15 / read $0.03 per 1M tokens -- https://www.together.ai/pricing -- checked 2026-12-25
- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens -- https://www.together.ai/pricing -- checked 2026-12-25

Notes:

- This is the open-weight host. **Its batch API gives no discount on these models**: the list of discounted models holds only speech-to-text ones, so Overspec shows no batch saving here. Source: https://docs.together.ai/docs/inference/batch/overview
- No write charge is published, so the write price equals input. Qwen3.5 9B has no cached price, so it gets no caching saving.
- Serverless prices for the default region. US-only versions cost 25% more.
