import { notFound } from "next/navigation";
import { PREVIEW_SIZE, previewImage } from "@/components/preview-image";
import { formatUsd } from "@/lib/form/numbers";
import { getSharedReport } from "@/lib/server/shared-report";

export const alt = "What this LLM setup costs today and what it could cost";
export const size = PREVIEW_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const shared = await getSharedReport((await params).id);
  if (!shared) notFound();
  const { verdict, currentMonthly, optimisedMonthly, annualSavings } = shared.view;
  if (verdict === "efficient") {
    return previewImage({
      lead: "This setup is already lean",
      figure: formatUsd(currentMonthly),
      detail: "a month, with nothing worth cutting",
      needed: 1,
    });
  }
  return previewImage({
    lead: "This LLM bill could be smaller by",
    figure: formatUsd(annualSavings),
    detail: `a year. From ${formatUsd(currentMonthly)} to ${formatUsd(optimisedMonthly)} a month, same quality bar.`,
    needed: optimisedMonthly / currentMonthly,
  });
}
