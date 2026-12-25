# Metrics

Targets below are assumptions until real reports come in.

## North Star: large-saving leads per month

One lead is one person whose report shows more than $1,000 a month in savings and who then leaves an email or books a call. I count each person once a quarter, however often they return.

Someone checks their LLM setup when a model retires or an invoice jumps, perhaps three times a year. A good visit ends with a decision, so daily or weekly use says nothing. Total reports would mislead too, because students and hobby projects can fill that number without helping Meterline. This metric only moves when the right person got a result they believed enough to act on.

Its weakness is that it could tempt us to show bigger savings. So I would also watch the share of reports that say "nothing worth changing". If that falls after an engine change, I check the engine first.

## Three inputs that drive it

| Input | First target | What moves it |
|---|---|---|
| Completion: finished reports ÷ people who start the form | 60% | Plain-English intake, fewer fields, good defaults |
| Fit: reports over $1,000 a month ÷ all reports | 24% | Which channels I spend time on |
| Loop: new finished reports per 100 public links created | 20 | The preview image, and the button on a shared report |

The 24% comes from the channel mix in [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md). The other two are guesses.

## What I would instrument first

1. Five steps: form started, description read, report finished, link created, email or call. Each carries the channel and a savings band (under $50, $50 to $1,000, over $1,000).
2. Which guessed fields people correct before asking for the result. If most change the token counts, the intake is guessing badly.
3. Whether a finished report began on someone else's public link.

These are counts only. The typed description, company and exact volumes stay out of them. The privacy answer on the page has to mention the counts before I switch them on.

## The number that would change our direction

Three or fewer calls booked from the first 100 reports over $1,000.

I assume 15% will book, and the plan breaks even at 8%. If the true rate were 8%, seeing three or fewer in 100 would happen about 4% of the time. After only 25 large reports, that rate gives zero calls about 12% of the time, so I would not decide that early.

At 24% fit, 100 large reports means about 410 finished reports, which is several months of work at the first month's pace.

If we hit that number, people like the answer and don't want a sales call. I would drop the call offer and test a self-serve gateway trial on the same reports, since switching models is the work they still have to do.
