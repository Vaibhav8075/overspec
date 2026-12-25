import { TIER_LABELS } from "@/lib/domain/names";
import { formatUsd } from "@/lib/form/numbers";
import type { OptionView } from "@/lib/report/view";

/** Prices per million tokens go down to fractions of a cent, so keep the digits. */
const perMillion = (price: number) =>
  price.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 4 });

/** The three cheapest models that meet the quality asked for, side by side. */
export function ModelOptions({ options }: { options: readonly OptionView[] }) {
  if (options.length === 0) return null;
  return (
    <ul className="grid gap-px overflow-hidden rounded-md border border-rule bg-rule md:grid-flow-col md:auto-cols-fr">
      {options.map((option) => (
        <li key={option.name} className="bg-sheet p-4 sm:p-5">
          <p className="min-h-6 text-base text-soft">
            {[option.isPick && "Our pick", option.isCurrent && "What you use now"].filter(Boolean).join(", ")}
          </p>
          <h5 className={`text-xl ${option.isPick ? "font-bold" : "font-semibold"}`}>{option.name}</h5>
          <p className="mt-2 text-xl">
            <span className="font-semibold">{formatUsd(option.monthlyCost)}</span> a month
          </p>
          <dl className="mt-3 space-y-1 text-base">
            <Row name="Quality tier">{TIER_LABELS[option.tier]}</Row>
            <Row name="Input, per 1M">{perMillion(option.inputPrice)}</Row>
            <Row name="Output, per 1M">{perMillion(option.outputPrice)}</Row>
          </dl>
          <p className="mt-3 text-pretty text-base">{option.tradeOff}</p>
          <p className="mt-2 text-pretty text-base text-soft">
            Evidence:{" "}
            <a href={option.evidenceUrl} rel="noopener">
              {option.evidence}
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}

function Row({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-soft">{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}
