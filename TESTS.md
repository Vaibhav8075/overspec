# Tests

Run everything with `npm test` (Vitest). To run one file, add its path: `npx vitest run src/lib/engine/analyse.test.ts`.

## Cost engine

| File | What it covers |
|---|---|
| `src/lib/engine/baseline.test.ts` | Input and output tokens are priced separately, lines on different models add up, and an unpriced model is refused |
| `src/lib/engine/billing.test.ts` | Prompt caching with write charges and minimum prefix lengths, batch and off-peak rates, and the rule that the two discounts stack only where the provider says so |
| `src/lib/engine/analyse.test.ts` | Each lever on its own, quality limits, older models never recommended, the committed discount kept apart, and **"levers are not double-counted"**: the savings of all levers equal the total, and caching is measured on the new model instead of the one it replaced |
| `src/lib/engine/safeguards.test.ts` | Long-prompt surcharges, requests too long for a model, no model change for a saving under $50 a month, near ties going to the better tier, and a warning when the current model is below the quality asked for |
| `src/lib/engine/invariants.test.ts` | 2,000 generated workloads: no lever is negative, levers add up to the total, and the optimised bill is never above today's |

Prices in the engine tests are made up and round, so the expected totals can be checked by hand. The arithmetic is in the comments.

## Data

| File | What it covers |
|---|---|
| `src/lib/domain/schemas.test.ts` | Valid workloads pass; percentages given as whole numbers, negative tokens, unknown task types, zero requests and empty workloads fail; a price needs a source link and a date |
| `src/lib/catalogue/models.test.ts` | Every catalogue entry is valid and sourced, ids are unique, and at least six providers have a flagship and a small model |
| `src/lib/catalogue/sources.test.ts` | Every price in the code appears in `PRICING_SOURCES.md` with the same value |
| `src/lib/catalogue/tiers.test.ts` | Tiers follow from the published scores and the stated cut-offs, and match `MODEL_TIERS.md` |

## Form

| File | What it covers |
|---|---|
| `src/lib/form/numbers.test.ts` | Reading numbers as people type them ("40k", "40,000") and converting percentages to shares |
| `src/lib/form/draft.test.ts` | Turning what was typed into a workload and back |
| `src/lib/form/validate.test.ts` | Each field gets its own error message, and a model that left the catalogue is refused |
| `src/lib/form/storage.test.ts` | Saved entries come back after a reload, and corrupt or old data is ignored |
| `src/lib/form/bill.test.ts` | The figures, names and price sources the result shows, and that no benchmark evidence is sent to the browser |
