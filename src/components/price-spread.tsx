import type { Model } from "@/lib/domain/model";
import { baselineCost } from "@/lib/engine/baseline";
import { formatCount, formatUsd } from "@/lib/form/numbers";
import { MeasuredBar } from "./measured-bar";

const JOB = { requestsPerMonth: 200_000, inputTokens: 1_000, outputTokens: 50 };

/** The same job on three sizes of model, drawn to scale from real list prices. */
export function PriceSpread({ models }: { models: readonly Model[] }) {
  const { lines } = baselineCost(
    models.map((model) => ({ id: model.id, modelId: model.id, ...JOB })),
    models,
  );
  const totals = lines.map((line) => line.total);
  const longest = Math.max(...totals);
  const smallest = Math.min(...totals);

  return (
    <figure>
      <figcaption className="text-pretty">
        <span className="font-semibold">One job, three models, monthly cost to scale.</span> Tagging{" "}
        {formatCount(JOB.requestsPerMonth)} support tickets, {formatCount(JOB.inputTokens)} tokens in
        and {formatCount(JOB.outputTokens)} out each.
      </figcaption>
      <ul className="mt-5 space-y-3">
        {models.map((model, index) => (
          <li key={model.id}>
            <p className="mb-1">{model.name}</p>
            <MeasuredBar length={totals[index] / longest} figure={formatUsd(totals[index])}>
              <div className="bg-ink" style={{ width: `${(smallest / totals[index]) * 100}%` }} />
              {totals[index] > smallest && <div className="hatched excess-grows flex-1" />}
            </MeasuredBar>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex gap-2.5 text-pretty text-soft">
        <span aria-hidden="true" className="hatched mt-1 h-4 w-7 shrink-0" />
        <span>Hatched: what you overpay if the smallest model does the job well enough.</span>
      </p>
    </figure>
  );
}
