# Dev log

The submission form lists DEVLOG.md and the brief lists BUILD_LOG.md. This is the same log under both names.

Seven calendar days, three with work on them, and the commits show the same three. I did not keep this log day by day. I wrote it on 27 December from the git history and my own count of hours, so where I noted nothing at the time, it says so. Claude Code wrote nearly all of the code; see RETRO.md.

## Day 1 -- 2026-12-21
**Hours worked:** 2
**Shipped today:** Project setup with Next.js, TypeScript, Tailwind and ESLint. Schemas for a workload and for a model price; a price without a source link and a date is refused. The first part of the engine, which works out today's monthly cost. CI that runs lint, type check and tests.
**Learned:** Making the code refuse a price without a source keeps the whole list honest. It is easier than remembering to check.
**Stuck on:** Nothing noted at the time.
**Tomorrow:** Nothing noted at the time. The next work was on the 25th.

## Day 2 -- 2026-12-22
**Hours worked:** 0
Day off: family, travel or rest.

## Day 3 -- 2026-12-23
**Hours worked:** 0
Day off: family, travel or rest.

## Day 4 -- 2026-12-24
**Hours worked:** 0
Day off: family, travel or rest.

## Day 5 -- 2026-12-25
**Hours worked:** 3
**Shipped today:** Almost everything. In the morning: list prices for 32 models with sources, quality tiers from public benchmarks, the savings engine, the form and the first results page. In the afternoon: the full report, plain-English intake with a daily spending cap, public report pages with a preview image, the email form, the delete link, and the first live deployment at overspec.vercel.app.
**Learned:** Three things. Let code do the sums, and let the model only copy numbers. Check how a benchmark was run before trusting its score. Set the money aside before calling the model, or many calls at once can pass the daily cap.
**Stuck on:** The intake read "a nightly job that tags 200k tickets" as 6 million requests a month. Telling the model more firmly did not hold, so code does that sum now.
**Tomorrow:** Nothing noted at the time.

## Day 6 -- 2026-12-26
**Hours worked:** 0
Day off: family, travel or rest.

## Day 7 -- 2026-12-27
**Hours worked:** 1
**Shipped today:** The description box can now use Google's Gemini when there is no Anthropic key. Tests get a minute each, because three files timed out on a busy laptop. Added robots.txt, a demo video, this log and the retro. Created the Postgres database and connected it to the live site.
**Learned:** Three things. A live site only sees a new setting, such as a database address, after it is deployed again. Testing on the live site matters: an earlier version of this entry said that a short-lived token from Vercel was enough to call the model, so no key had to be stored. On the live site every call was refused. A slow test can look like a broken one: three files failed only because the laptop was busy.
**Stuck on:** Vercel's AI Gateway. It answers `customer_verification_required` until a payment card is on the account, so I removed that route. The three customer conversations. I did not hold any, and CUSTOMER_CONVERSATIONS.md says so.
**Tomorrow:** Nothing, this is the deadline.
