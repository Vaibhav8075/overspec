import { formatUsd } from "../form/numbers";
import type { ReportView } from "./view";

/** The one-line version of a report, for page titles, previews and posts. */
export function reportHeadline(report: ReportView): string {
  return report.verdict === "efficient"
    ? `This ${formatUsd(report.currentMonthly)} a month LLM setup is already lean`
    : `This LLM bill could drop from ${formatUsd(report.currentMonthly)} to ${formatUsd(report.optimisedMonthly)} a month`;
}

export function shareMessage(report: ReportView): string {
  return report.verdict === "efficient"
    ? "I checked our LLM bill for waste and there was nothing worth cutting."
    : `I checked our LLM bill. It could be ${formatUsd(report.annualSavings)} a year smaller.`;
}
