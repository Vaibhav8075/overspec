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

/** The first result: what the workload costs today, in total and per job. */
export function BillSummary({ bill, outOfDate, headingRef }: BillSummaryProps) {
  const longest = Math.max(...bill.lines.map((line) => line.total));
  const notes = [...new Map(bill.lines.filter((line) => line.note).map((line) => [line.modelName, line.note]))];

  const datesChecked = [...new Set(bill.sources.map((source) => source.checkedOn))].sort();

  return (
    <section aria-labelledby="bill-heading" className="mt-16">
      <h2 id="bill-heading" ref={headingRef} tabIndex={-1} className="text-3xl font-bold tracking-tight">
        Your bill today
      </h2>
      {outOfDate && (
        <p className="mt-3 border-l-4 border-excess pl-3 font-semibold">
          You have changed the form since. Work out the bill again to update these figures.
        </p>
      )}

      <div className="mt-6 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <p className="text-[clamp(3rem,2rem+5vw,5.5rem)] leading-none font-bold tracking-tight wrap-anywhere proportional-nums">
            {formatUsd(bill.monthlyTotal)}
          </p>
          <p className="mt-3 text-xl">
            a month, or {formatUsd(bill.monthlyTotal * 12)} a year at this volume.
          </p>
          <p className="mt-5 max-w-prose text-pretty text-soft">
            This is the list price of standard requests, before any caching, batch or negotiated
            discount. If your invoice is lower, you probably have some of those already.
          </p>
        </div>

        <ul className="space-y-7">
          {bill.lines.map((line) => (
            <li key={line.lineId}>
              <h3 className="text-xl font-semibold wrap-anywhere">{line.label}</h3>
              <p className="mb-2 text-soft">
                {line.modelName}, {formatCount(line.requestsPerMonth)} requests a month
              </p>
              <MeasuredBar length={longest > 0 ? line.total / longest : 0} figure={formatUsd(line.total)}>
                <div className="flex-1 bg-ink" />
              </MeasuredBar>
              <p className="mt-1">
                Input {formatUsd(line.inputCost)}, output {formatUsd(line.outputCost)}
              </p>
            </li>
          ))}
        </ul>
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
        {notes.map(([modelName, note]) => (
          <p key={modelName} className="mt-1">
            {modelName}: {note}
          </p>
        ))}
      </div>
    </section>
  );
}
