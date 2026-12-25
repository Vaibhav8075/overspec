import "server-only";
import type { LeadKind } from "../domain/lead";
import { formatUsd } from "../form/numbers";
import type { ReportView } from "../report/view";

interface ReportEmail {
  kind: LeadKind;
  view: ReportView;
  reportUrl: string;
  deleteUrl: string;
}

const OPENING: Record<LeadKind, string> = {
  report: "Here is the report you asked us to keep for you.",
  call: "Here is your report. You also asked for a call with Meterline about the rest of the bill, and we have noted that.",
  "price-drop": "We will write when a price change would make this setup cheaper. Until then, here is where it stands.",
};

/** Plain text on purpose: it reads the same everywhere and looks like a person wrote it. */
export function composeEmail({ kind, view, reportUrl, deleteUrl }: ReportEmail): { subject: string; text: string } {
  const lean = view.verdict === "efficient";
  return {
    subject: lean
      ? "Your LLM setup is already lean"
      : `Your LLM bill: ${formatUsd(view.currentMonthly)} a month could be ${formatUsd(view.optimisedMonthly)}`,
    text: [
      OPENING[kind],
      "",
      `Today: ${formatUsd(view.currentMonthly)} a month`,
      ...(lean
        ? ["We found less than $50 a month to save, so we would leave it alone."]
        : [
            `After the changes: ${formatUsd(view.optimisedMonthly)} a month`,
            `Saved in a year: ${formatUsd(view.annualSavings)}`,
            "",
            ...view.lines.map((line) => `${line.label}: ${line.reason}`),
          ]),
      "",
      `Full report: ${reportUrl}`,
      "Anyone with that link can open it. It does not show your email or company.",
      "",
      `To delete your details: ${deleteUrl}`,
      "",
      "Overspec, a free tool from Meterline. Meterline is a fictional company, invented for this project.",
    ].join("\n"),
  };
}

export type SendResult = "sent" | "off" | "failed";

/** Never throws: the report is already saved by now, and a mail problem must not hide that. */
export async function sendEmail(to: string, message: { subject: string; text: string }): Promise<SendResult> {
  const { RESEND_API_KEY: key, EMAIL_FROM: from } = process.env;
  if (!key || !from) return "off";
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [to], ...message }),
      signal: AbortSignal.timeout(8_000),
    });
    if (response.ok) return "sent";
    console.error("Email was refused with status", response.status);
  } catch (error) {
    console.error("Email could not be sent:", error instanceof Error ? error.name : "unknown error");
  }
  return "failed";
}
