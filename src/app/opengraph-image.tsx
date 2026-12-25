import { PREVIEW_SIZE, previewImage } from "@/components/preview-image";
import { MODELS } from "@/lib/catalogue/models";
import { MODEL_TIERS } from "@/lib/catalogue/tiers";
import { EXAMPLE_WORKLOAD } from "@/lib/form/example";
import { formatUsd } from "@/lib/form/numbers";
import { buildReportView } from "@/lib/report/view";

export const alt = "Overspec shows what your LLM setup costs and what it could cost";
export const size = PREVIEW_SIZE;
export const contentType = "image/png";

/** The card for the home page, worked out from the same example the form can load. */
export default function Image() {
  const { currentMonthly, optimisedMonthly } = buildReportView(EXAMPLE_WORKLOAD, MODELS, MODEL_TIERS);
  return previewImage({
    lead: `An example bill of ${formatUsd(currentMonthly)} a month needs only`,
    figure: formatUsd(optimisedMonthly),
    detail: "Hatched: what it overpays. Free, no login.",
    needed: optimisedMonthly / currentMonthly,
  });
}
