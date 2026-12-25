# Overspec

Overspec is a free web app for engineers and founders who pay for LLM APIs. You describe a workload, and it shows what that workload costs today, which cheaper models would still meet your quality needs, and which pricing options you are not using.

**Status:** in progress. The form, the sourced price list, the quality tiers and the savings engine work. Plain-English intake, saved and shareable reports, and the sign-up form come next.

## Quick start

Requires Node.js 22 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm test
npm run lint
npm run typecheck
```

No environment variables are needed yet.

## Principles

- **Costs come from code, never from an LLM.** The model only turns a plain-English description into form fields, which you check before anything is calculated.
- **No price without a source.** The catalogue schema rejects any price that has no official link and no date checked.
- **No saving counted twice.** Each change is measured on the bill left by the one before it, so the parts add up to the total.
- **No invented savings.** If a setup is already efficient, the report says so.

## Where to look

- [PRICING_SOURCES.md](PRICING_SOURCES.md): every price, its official page and the date it was checked
- [MODEL_TIERS.md](MODEL_TIERS.md): how models are rated for each kind of work, and on what evidence
- [TESTS.md](TESTS.md): what each test covers
