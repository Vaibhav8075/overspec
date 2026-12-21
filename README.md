# Overspec

Overspec is a free web app for engineers and founders who pay for LLM APIs. You describe a workload, and it shows what that workload costs today, which cheaper models would still meet your quality needs, and which pricing options you are not using.

**Status:** day 1 of a 6-day build. The workload schema and the baseline cost calculation work. The form, the savings engine and the report page come next.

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
- **No invented savings.** If a setup is already efficient, the report says so.
