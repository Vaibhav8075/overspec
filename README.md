# Overspec

Overspec is a free web app for engineers and founders who pay for LLM APIs. Describe what you use a model for, and it shows what that costs today, which cheaper models still meet your quality bar, and what caching, batch pricing and routing would save. If your setup is already lean, it says so.

**Live: [overspec.vercel.app](https://overspec.vercel.app)**

**Demo video: [overspec.vercel.app/demo.mp4](https://overspec.vercel.app/demo.mp4)** (80 seconds, captions, no sound)

![The result: a yearly saving of $31,053, with the bill today and after the changes](docs/result.png)

| Describe it, then check the guesses | See where the savings come from |
|---|---|
| ![The form filled in from a description, with estimated fields outlined in dashes](docs/intake.png) | ![A chart of what each change takes off the bill](docs/savings.png) |

A shared link shows this preview:

![Preview image: this LLM bill could be smaller by $14,853 a year](docs/preview.png)

Built for a take-home assignment. Meterline, the company behind the tool, is fictional.

## Quick start

Needs Node.js 22 or newer.

```bash
npm install
npm run dev        # http://localhost:3000

npm test
npm run lint
npm run typecheck
```

The calculator needs no accounts or settings. To turn on the rest, copy `.env.example`, take `.example` off the end of the name, and fill in what you want. A feature without its setting says it is off.

| Variable | Turns on |
|---|---|
| `DATABASE_URL` | Public links and sign-ups. A Postgres address, or `file:./.data` to run Postgres inside the app locally. Tables are created on first use |
| `ANTHROPIC_API_KEY` or `GEMINI_API_KEY` | The description box, read by Claude Haiku 5.5 or Gemini 3.5 Flash-Lite. It also needs `DATABASE_URL`, which holds the spending cap |
| `RESEND_API_KEY`, `EMAIL_FROM` | The email with the report link |

### Deploy

1. Import the repo in Vercel. It needs no build settings.
2. Under Storage, create a Neon Postgres database and connect it to the project. Vercel adds `DATABASE_URL`.
3. For the description box, add one of the two model keys and redeploy. A Gemini key is free and needs no card, but on that plan Google may use the text to improve its products, and the page says so. If both keys are set, Anthropic's is used.
4. For emails, add the two Resend variables and redeploy.

## Decisions

1. **The model reads, the code calculates.** The model once turned "a nightly job that tags 200k tickets" into 6 million a month. Now it only reports the amount, the period and the words they came from, and code does the sum. The cost is more code, and a few phrasings the code reads too cautiously.
2. **The cheaper model must earn its tier.** If a benchmark was run at high effort, or does not say, the model counts one tier lower, because most people will not pay for that effort. We show smaller savings than we could, and people are less likely to switch to something worse.
3. **Prices are typed in by hand, with a source and a date.** Reading them off web pages automatically would be fresher, but a silent misread would break every report. Someone has to recheck them, and each report shows the date.
4. **A shared report is a snapshot.** It keeps the figures from the day it was made. It can go out of date, but the link never changes after someone has forwarded it.
5. **One database for everything.** Limits and the spending cap would be faster in Redis. Postgres does both in single statements that hold under simultaneous requests, and it is one less service to run. [ARCHITECTURE.md](ARCHITECTURE.md) says when I would change that.

## Not finished

- The email with the report link is written, but the live site has no mail account yet, so it cannot send one. The page says so and asks you to copy the public link instead.
- The price-drop signup stores the address, but no job watches prices and writes to people yet.
- Current costs assume list price. The form does not ask whether you already use caching or have a discount.

## More

| Engineering | Business |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | [GTM.md](GTM.md) |
| [PROMPTS.md](PROMPTS.md) | [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) |
| [PRICING_SOURCES.md](PRICING_SOURCES.md) | [LANDING_COPY.md](LANDING_COPY.md) |
| [MODEL_TIERS.md](MODEL_TIERS.md) | [METRICS.md](METRICS.md) |
| [TESTS.md](TESTS.md) | |

The preview image uses [Sofia Sans](https://github.com/lettersoup/Sofia-Sans), under the SIL Open Font License in `src/assets/OFL.txt`.
