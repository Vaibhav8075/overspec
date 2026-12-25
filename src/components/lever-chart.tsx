import { LEVER_LABELS } from "@/lib/domain/names";
import { LEVERS } from "@/lib/domain/report";
import { formatUsd } from "@/lib/form/numbers";
import type { ReportView } from "@/lib/report/view";

/** Rounds away the float noise left by adding savings up. */
const isNothing = (amount: number) => amount < 0.005;

/**
 * The bill being cut down, one lever at a time. Each row starts at zero: the solid
 * part is what is left to pay, the hatched part is what that lever takes off.
 */
export function LeverChart({ report }: { report: ReportView }) {
  const share = (amount: number) => `${(amount / report.currentMonthly) * 100}%`;
  const steps = LEVERS.map((lever, index) => {
    const savedSoFar = LEVERS.slice(0, index + 1).reduce((sum, name) => sum + report.savings[name], 0);
    return { lever, saved: report.savings[lever], left: Math.max(0, report.currentMonthly - savedSoFar) };
  });

  return (
    <figure>
      <figcaption>
        <h3 className="text-2xl font-bold tracking-tight">Where the savings come from</h3>
        <p className="mt-1 max-w-prose text-pretty text-soft">
          Applied from top to bottom, each to the bill left by the one above it. That way nothing is
          counted twice.
        </p>
      </figcaption>
      <dl className="mt-5 border-t border-rule">
        <ChartRow name="Today" figure={formatUsd(report.currentMonthly)}>
          <div className="h-full bg-ink" style={{ width: "100%" }} />
        </ChartRow>
        {steps.map(({ lever, saved, left }) => (
          <ChartRow
            key={lever}
            name={LEVER_LABELS[lever].name}
            figure={isNothing(saved) ? "$0" : `−${formatUsd(saved)}`}
            detail={isNothing(saved) ? LEVER_LABELS[lever].nothing : undefined}
          >
            {!isNothing(saved) && (
              <>
                <div className="h-full bg-ink" style={{ width: share(left) }} />
                <div className="hatched h-full" style={{ width: `max(5px, ${share(saved)})` }} />
              </>
            )}
          </ChartRow>
        ))}
        <ChartRow name="After the changes" figure={formatUsd(report.optimisedMonthly)}>
          <div className="h-full bg-ink" style={{ width: `max(3px, ${share(report.optimisedMonthly)})` }} />
        </ChartRow>
      </dl>
    </figure>
  );
}

interface ChartRowProps {
  name: string;
  figure: string;
  detail?: string;
  children?: React.ReactNode;
}

function ChartRow({ name, figure, detail, children }: ChartRowProps) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 border-b border-rule py-3 sm:grid-cols-[14rem_1fr_6.5rem]">
      <dt className="font-semibold">{name}</dt>
      <dd className="text-right text-xl font-semibold sm:order-last">{figure}</dd>
      <dd className="col-span-2 sm:col-span-1">
        {detail ? <span className="text-soft">{detail}</span> : <span className="flex h-6">{children}</span>}
      </dd>
    </div>
  );
}
