# Architecture

```mermaid
flowchart TD
  subgraph Browser
    Box["Description box"]
    Form["Workload form<br/>saved in localStorage"]
    Result["Result, link and email form"]
  end
  subgraph Server["Next.js on Vercel"]
    Describe["describeWorkload"]
    Price["priceWorkload"]
    Share["shareReport / keepReport"]
    Engine["Cost engine<br/>plain functions"]
    Data["Prices and quality tiers<br/>typed files in the repo"]
    Page["/r/[id] and its preview image"]
  end
  Haiku["Gemini 3.5 Flash-Lite<br/>or Claude Haiku 5.5"]
  DB[("Postgres on Neon")]
  Resend["Resend"]

  Box --> Describe
  Describe -->|"rate limit, spending cap"| DB
  Describe -->|"text in, JSON out"| Haiku
  Describe -->|"checked fields, guesses marked"| Form
  Form --> Price --> Engine
  Data --> Engine
  Engine --> Result
  Result --> Share --> DB
  Share --> Resend
  DB --> Page
```

## From a description to a report

1. **Describe.** The visitor writes up to 2,000 characters. The server checks the visitor's limits, sets aside the most the call could cost, and sends the text to a small model with a fixed output schema.
2. **Check.** `readIntake` treats the reply as untrusted. It parses it against the schema, converts volumes to a month, blanks impossible numbers, and drops a caching share that no words in the description support. Anything the visitor did not write is marked as our estimate.
3. **Review.** The fields land in the ordinary form. Nothing is priced until the visitor presses "Work out my bill". Whatever fails in steps 1 and 2 ends in a message, and the form below still works.
4. **Price.** The server validates the workload again and runs the engine. Same input, same answer. No model is involved.
5. **Keep or share.** The report is saved only if the visitor asks for a link or leaves an email. The names they gave their jobs are replaced first. The email, company and role go in another table that the public page never reads.

## How the engine avoids counting a saving twice

Levers run in a fixed order: cheaper model, small model for easy requests, caching, batch. Each one is priced on the setup left by the one before it. Caching is therefore worked out on the model we recommend, not the one we just replaced.

The model comes first because it changes the prices every later lever depends on. Batch comes last because providers differ on whether it can be combined with caching, and by then we know how much is cached. A lever is credited only for taking the bill below its lowest point so far, so none can show a negative saving and the parts always add up to the total.

Meterline's 20% is worked out after all of this and shown separately. It needs a contract, so it is never in the headline.

## Why this stack

- **Next.js.** The home page has to be fast and static, the shared pages need metadata and a drawn image on the server, and the API key must stay out of the browser. One framework covers all three. The price list stays on the server too; the browser gets only the finished report.
- **TypeScript and Zod.** The model's reply, a stored report and a form submission are all untrusted input, and each goes through a schema.
- **Postgres on Neon.** Reports, leads, rate limits and the spending cap share one database. The HTTP driver suits serverless functions because it holds no connection open. Locally and in tests, PGlite runs real Postgres inside the process, so the SQL that is tested is the SQL that ships.
- **Tailwind, no component library.** There are few components and the look is specific.

## Keeping the LLM cheap and quick

| Guard | Value |
|---|---|
| Model | Gemini 3.5 Flash-Lite, or Claude Haiku 5.5 if there is an Anthropic key. Both at low effort. Haiku costs about $0.0009 for a typical description |
| Input | 2,000 characters |
| Output | 4,000 tokens at most, thinking included. The longest reply in our tests was 2,011 |
| Time | 20 seconds, no automatic retry |
| Per network | 5 in 10 minutes and 20 a day |
| All visitors together | $1 a day. The brief allows $5 |

The cap is held before the money is spent. One SQL statement adds the worst-case cost of the call to today's total, but only if the total stays under the cap. If it would not, no call is made. When the reply arrives, the unused part is given back. A burst of requests cannot get past this, because the check and the addition are the same statement. A call that times out keeps its worst-case amount, since it may still be billed.

When the cap is reached, visitors are told the feature is done for the day and use the form. If the database is down or not set up, the intake switches off, because there would be nothing to hold the cap. The key should also have a monthly limit at the provider, in case this code is wrong.

Which model reads the text depends on the key. The prompt was tuned on Claude Haiku 5.5, so an Anthropic key wins. The live site uses Google's free plan. I first tried Vercel's AI Gateway, which needs no stored key, but it refuses calls until the account has a payment card on file. The cap counts Gemini's paid price even though the plan is free, so it still holds if the plan changes.

Visitors are counted by a keyed hash of their network address that changes every day. The address itself is never stored.

## What I would change for 10,000 reports a day

That is about 7 a minute on average and perhaps 100 in a busy one. Pricing is plain arithmetic, so it is not the problem. In the order things would break:

1. **The spending cap.** If every report used the intake, it would cost about $9 a day. I would raise the cap on purpose, and store results by a hash of the description so repeats are free.
2. **Email.** Sending happens inside the request today, and a failure is shown but not retried. I would write emails to a table and have a scheduled job send them with retries.
3. **Shared pages.** One popular link means a database read and an image drawn on every view. Reports never change, so both can be cached for good on first view.
4. **Growing tables.** Reports are kept for ever today. I would record when each was last opened and delete those nobody has looked at for a year.
5. **Rate limits.** They cost one or two writes per request. If the database felt it, I would move them to Redis.
6. **Prices.** They are typed in by hand from official pages. With more visitors a stale price does more harm, so a daily job would compare each page with the last copy and alert someone. A person would still approve the change.
