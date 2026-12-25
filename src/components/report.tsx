import { QUALITY_LABELS, TASK_LABELS } from "@/lib/domain/names";
import { formatCount, formatUsd } from "@/lib/form/numbers";
import type { LineView, ReportView } from "@/lib/report/view";
import { LeverChart } from "./lever-chart";
import { MeasuredBar } from "./measured-bar";
import { ModelOptions } from "./model-options";

const longDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

/** The headline figures. The same block opens your own result and a shared one. */
export function ReportFigures({ report }: { report: ReportView }) {
  if (report.verdict === "efficient") {
    return (
      <div className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <dl>
          <Figure label="Today, a month" amount={report.currentMonthly} large />
        </dl>
        <p className="max-w-prose text-xl text-pretty">
          {report.monthlySavings < 0.005
            ? "We found nothing to save at this quality level."
            : `We found ${formatUsd(report.monthlySavings)} a month to save.`}{" "}
          That is not worth the time it takes to change, so our advice is to leave it alone.
        </p>
      </div>
    );
  }
  return (
    <dl className="flex flex-wrap items-end gap-x-14 gap-y-6">
      <Figure label="You could save, a year" amount={report.annualSavings} large />
      <Figure label="Today, a month" amount={report.currentMonthly} />
      <Figure label="After the changes, a month" amount={report.optimisedMonthly} />
    </dl>
  );
}

function Figure({ label, amount, large = false }: { label: string; amount: number; large?: boolean }) {
  return (
    <div className={large ? "w-full lg:w-auto" : undefined}>
      <dt className={large ? "text-xl font-semibold" : "text-soft"}>{label}</dt>
      <dd
        className={`leading-none font-bold tracking-tight wrap-anywhere proportional-nums ${
          large ? "mt-1 text-[clamp(3.75rem,2rem+8vw,8rem)]" : "mt-1.5 text-4xl"
        }`}
      >
        {formatUsd(amount)}
      </dd>
    </div>
  );
}

/** Everything under the headline: the levers, each job, and what the numbers rest on. */
export function ReportDetails({ report }: { report: ReportView }) {
  const longest = Math.max(...report.lines.map((line) => line.currentCost));
  const datesChecked = [...new Set(report.sources.map((source) => source.checkedOn))].sort();

  return (
    <div className="space-y-14">
      {report.verdict !== "efficient" && <LeverChart report={report} />}

      <section aria-labelledby="jobs-heading">
        <h3 id="jobs-heading" className="text-2xl font-bold tracking-tight">
          {report.verdict === "efficient" ? "What we checked" : "What to change, job by job"}
        </h3>
        <ul className="mt-5 space-y-12">
          {report.lines.map((line, index) => (
            <li key={index}>
              <JobReport line={line} longest={longest} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="basis-heading" className="border-t border-rule pt-6">
        <h3 id="basis-heading" className="text-2xl font-bold tracking-tight">
          What these numbers rest on
        </h3>
        <ul className="mt-3 max-w-prose list-disc space-y-2 pl-5 text-pretty marker:text-soft">
          <li>
            Today&rsquo;s bill is the list price. If you already use caching or batch pricing, or have a
            negotiated rate, you pay less now and would save less too.
          </li>
          <li>
            Quality tiers come from public benchmarks, not from your data. Try a new model on your own
            examples before you switch. When two models cost nearly the same, we pick the better tier.
          </li>
          <li>
            Caching assumes 9 in 10 requests find the prompt already stored. Moving easy requests to a
            small model assumes the share named above, and you need a way to spot them.
          </li>
          <li>
            Prices from{" "}
            {report.sources.map((source, index) => (
              <span key={source.provider}>
                {index > 0 && ", "}
                <a href={source.url} rel="noopener">
                  {source.provider}
                </a>
              </span>
            ))}
            , checked {datesChecked.map((date) => longDate.format(new Date(date))).join(" and ")}.
          </li>
          {report.notes.map(({ modelName, note }) => (
            <li key={modelName}>
              {modelName}: {note}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function JobReport({ line, longest }: { line: LineView; longest: number }) {
  const saves = line.currentCost - line.optimisedCost > 0.005;
  return (
    <article>
      <h4 className="text-xl font-semibold wrap-anywhere">{line.label}</h4>
      <p className="mb-3 text-soft">
        {line.modelName}. {TASK_LABELS[line.taskType]}, {QUALITY_LABELS[line.quality].name.toLowerCase()}.{" "}
        {formatCount(line.requestsPerMonth)} requests a month, {formatCount(line.inputTokens)} tokens in and{" "}
        {formatCount(line.outputTokens)} out.
      </p>
      <MeasuredBar length={longest > 0 ? line.currentCost / longest : 0} figure={formatUsd(line.currentCost)}>
        <div
          className="bg-ink"
          style={{ width: `${line.currentCost > 0 ? (line.optimisedCost / line.currentCost) * 100 : 100}%` }}
        />
        {saves && <div className="hatched flex-1" />}
      </MeasuredBar>
      <p className="mt-3 max-w-[68ch] text-xl text-pretty">
        {saves && <strong>Could be {formatUsd(line.optimisedCost)}. </strong>}
        {line.reason}
      </p>
      {line.options.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 font-semibold">
            {line.options.length === 1
              ? "The one model that meets your quality bar"
              : `The ${line.options.length === 2 ? "two" : "three"} best-value models that meet your quality bar`}
          </p>
          <p className="mb-3 max-w-prose text-pretty text-soft">
            Monthly cost for the whole job, with caching and batch pricing but before easy requests move
            to a small model.
          </p>
          <ModelOptions options={line.options} />
        </div>
      )}
    </article>
  );
}
