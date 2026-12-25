import type { Ref } from "react";
import type { Bill } from "@/lib/form/bill";
import { formatCount, formatUsd } from "@/lib/form/numbers";
import { MeasuredBar } from "./measured-bar";

const longDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

export interface BillSummaryProps {
  bill: Bill;
  /** True when the form has changed since these figures were worked out. */
  outOfDate: boolean;
  /** Lets the form move focus here when a new result arrives. */
  headingRef: Ref<HTMLHeadingElement>;
}

/** What the workload costs today, what it could cost, and what to change for each job. */
export function BillSummary({ bill, outOfDate, headingRef }: BillSummaryProps) {
  const longest = Math.max(...bill.lines.map((line) => line.currentCost));
  const efficient = bill.verdict === "efficient";
  const datesChecked = [...new Set(bill.sources.map((source) => source.checkedOn))].sort();

  return (
    <section aria-labelledby="bill-heading" className="mt-16">
      <h2 id="bill-heading" ref={headingRef} tabIndex={-1} className="text-3xl font-bold tracking-tight">
        {efficient ? "Your setup is already lean" : "You could pay less"}
      </h2>
      {outOfDate && (
        <p className="mt-3 border-l-4 border-excess pl-3 font-semibold">
          You have changed the form since. Work out the bill again to update these figures.
        </p>
      )}

      <div className="mt-6 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <dl className="space-y-5">
            <Figure label="Today, a month" amount={bill.currentMonthly} />
            {!efficient && (
              <>
                <Figure label="After the changes, a month" amount={bill.optimisedMonthly} large />
                <Figure label="Saved in a year" amount={bill.annualSavings} />
              </>
            )}
          </dl>
          {efficient && (
            <p className="mt-5 max-w-prose text-xl text-pretty">
              We found less than $50 a month to save, so there is nothing here worth your time to
              change.
            </p>
          )}
          <p className="mt-5 max-w-prose text-pretty text-soft">
            Today&rsquo;s figure is the list price, before any discount. If you already use caching or
            batch pricing, or have a negotiated rate, you pay less now and would save less too.
          </p>
          {!efficient && (
            <p className="mt-3 max-w-prose text-pretty text-soft">
              Quality tiers come from public benchmarks, not from your data. Try a new model on your
              own examples before you switch.
            </p>
          )}
        </div>

        <div>
          <ul className="space-y-8">
            {bill.lines.map((line) => (
              <li key={line.lineId}>
                <h3 className="text-xl font-semibold wrap-anywhere">{line.label}</h3>
                <p className="mb-2 text-soft">
                  {line.modelName}, {formatCount(line.requestsPerMonth)} requests a month
                </p>
                <MeasuredBar
                  length={longest > 0 ? line.currentCost / longest : 0}
                  figure={formatUsd(line.currentCost)}
                >
                  <div
                    className="bg-ink"
                    style={{ width: `${line.currentCost > 0 ? (line.optimisedCost / line.currentCost) * 100 : 100}%` }}
                  />
                  {line.optimisedCost < line.currentCost && <div className="hatched flex-1" />}
                </MeasuredBar>
                {line.optimisedCost < line.currentCost && (
                  <p className="mt-1 text-lg font-semibold">Could be {formatUsd(line.optimisedCost)}</p>
                )}
                <p className="mt-1 max-w-prose text-pretty">{line.reason}</p>
              </li>
            ))}
          </ul>
          {!efficient && (
            <p className="mt-6 flex gap-2.5 text-pretty text-soft">
              <span aria-hidden="true" className="hatched mt-1 h-4 w-7 shrink-0" />
              <span>Hatched: what you could stop paying.</span>
            </p>
          )}
        </div>
      </div>

      <div className="mt-10 border-t border-rule pt-4 text-soft">
        <p>
          Prices from{" "}
          {bill.sources.map((source, index) => (
            <span key={source.provider}>
              {index > 0 && ", "}
              <a href={source.url} rel="noopener">
                {source.provider}
              </a>
            </span>
          ))}
          , checked {datesChecked.map((date) => longDate.format(new Date(date))).join(" and ")}.
        </p>
        {bill.notes.map(({ modelName, note }) => (
          <p key={modelName} className="mt-1">
            {modelName}: {note}
          </p>
        ))}
      </div>
    </section>
  );
}

function Figure({ label, amount, large = false }: { label: string; amount: number; large?: boolean }) {
  return (
    <div>
      <dt className={large ? "text-xl font-semibold" : "text-soft"}>{label}</dt>
      <dd
        className={`leading-none font-bold tracking-tight wrap-anywhere proportional-nums ${
          large ? "text-[clamp(3rem,2rem+5vw,5.5rem)]" : "mt-1 text-4xl"
        }`}
      >
        {formatUsd(amount)}
      </dd>
    </div>
  );
}
