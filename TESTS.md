# Tests

Run everything with `npm test` (Vitest).

| File | What it covers |
|---|---|
| `src/lib/engine/baseline.test.ts` | Input and output tokens are priced separately, lines on different models add up, and an unpriced model is refused |
| `src/lib/domain/schemas.test.ts` | Valid workloads pass; percentages given as whole numbers, negative tokens, unknown task types, zero requests and empty workloads fail; a price needs a source link and a date |

Prices in the tests are made up so that the expected totals can be checked by hand.
