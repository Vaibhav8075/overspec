# Unit economics

"Sourced" means a page I read. "Assumption" means my guess. Nothing here is a measured result.

## What a customer is worth

Overspec shrinks the bill before Meterline resells it, so I use the smaller one.

| Input | Value | Basis |
|---|---|---|
| Bill today, at list | $15,000/month | Assumption: inside the $5,000 to $25,000 band [33% of $1M to $5M companies report](https://mercury.com/blog/startup-economics-report-2026) for all AI products |
| Bill after changes | $9,000/month | Assumption: 40% saved |
| Customer pays | $7,200/month | Sourced: 20% off list, set by the brief |
| Meterline's bulk discount | 30% | Assumption: top of the [15% to 30% a consultancy reports](https://redresscompliance.com/genai-competitive-bid-timing-two-vendor-race) for Anthropic above about $500,000 a year |
| Meterline pays | $6,300/month | 9,000 × 0.70 |
| Margin | $900/month | 7,200 − 6,300 |
| Support | $150/month | Assumption: 2 hours at $75 |
| Contribution | $750/month | 900 − 150 |
| Contract | 12 months, 60% renew once | Assumption: many will shop around as prices fall |

**Customer value: 750 × 12 × 1.6 = $14,400.**

My hour costs $75. Assumption: the sourced [$64.44 US median for software developers and testers](https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm), rounded up for overhead.

## The assumption that decides everything

| Bulk discount | Margin/month | Customer value | Customers for $1M net |
|---|---|---|---|
| 15% | −$450 | −$11,520 | never |
| 20% | $0 | −$2,880 | never |
| 25% | $450 | $5,760 | 186 |
| 30% | $900 | $14,400 | 93 |
| 35% | $1,350 | $23,040 | 62 |

Managers have [put Anthropic's enterprise discount at about 15%](https://thenextweb.com/news/anthropic-openai-enterprise-discounts-tokens-the-information). At that rate Meterline loses money on every customer. With the acquisition costs below, break-even needs about 26.5%.

## Cost per customer by channel

All assumptions, from [GTM.md](GTM.md). "Large" means a saving over $1,000 a month. 15% of large reports book a call and 20% of calls sign. Each signing adds $1,500: five two-hour calls and ten hours of contract work.

| Channel | Hours | Reports | Large | Customers | CAC |
|---|---|---|---|---|---|
| Meterline invoices | 6 | 15 | 60% | 0.27 | $3,167 |
| Personal emails | 25 | 20 | 40% | 0.24 | $9,312 |
| Show HN | 12 | 35 | 10% | 0.11 | $10,071 |
| OpenAI forum | 14 | 15 | 20% | 0.09 | $13,167 |
| Product Hunt | 8 | 15 | 5% | 0.02 | $28,167 |

Product Hunt loses money. I would run it once, for the shared links.

## Break-even

The month costs 65 × $75 plus at most $150 of LLM calls (our $5 daily cap), so $5,025. Each customer leaves 14,400 − 1,500 = $12,900. We need 0.39 customers per 100 reports, or one per 257.

| Per 100 reports | Assumed | Break-even |
|---|---|---|
| Large | 24 | 24 |
| Calls booked | 3.6 (15%) | 1.9 (8%) |
| Customers | 0.73 (20%) | 0.39 (20%) |

At 0.73 expected customers, month one still has about a 48% chance of signing nobody.

## $1M ARR in 18 months

ARR here means net revenue: the yearly margin Meterline keeps. Counting gross spend resold, 12 customers reach $1M (12 × $86,400), but they leave only $129,600 of margin.

1. $1,000,000 ÷ $10,800 = 93 active customers.
2. With steady signing and 40% leaving at month 12, that takes about 107 signings, or 6 a month.
3. At 20% of calls, 107 signings need 535 calls, or 30 a month.
4. At 15% booked, 535 calls need 3,570 large reports.
5. If 20% of reports are large, that is about 17,900 reports, or 1,000 a month.

So this must be true: 1,000 reports a month from month one, someone selling full time, a 30% bulk discount, and cash to commit about $500,000 a year before five customers fill it.

I doubt this tool gets there alone. Fewer, larger accounts are likelier: at $27,000 a month after changes, 31 customers are enough.
