"use client";

import { useRef, useState, useTransition } from "react";
import { keepReport } from "@/app/actions";
import { SPEND_BANDS, type LeadKind } from "@/lib/domain/lead";
import type { Workload } from "@/lib/domain/workload";
import { formatUsd } from "@/lib/form/numbers";
import type { ReportView } from "@/lib/report/view";

interface KeepReportProps {
  report: ReportView;
  workload: Workload;
  reportId?: string;
  /** Saving a report by email also gives it a public link. */
  onSaved: (id: string) => void;
}

const UNREACHABLE = "Your details could not be sent. Check your connection and try again.";

interface Offer {
  heading: string;
  text: string;
  /** The first is the main button. */
  buttons: { kind: LeadKind; label: string }[];
}

/** What we offer depends on what we found. A lean setup is never sold anything. */
function offerFor(report: ReportView): Offer {
  const { committed } = report;
  if (report.verdict === "efficient") {
    return {
      heading: "Hear when prices drop",
      text: "There is nothing worth changing today, but prices move often. Leave your email and we will write when a change would make your setup cheaper.",
      buttons: [{ kind: "price-drop", label: "Tell me when prices drop" }],
    };
  }
  if (report.verdict === "large") {
    return {
      heading: `Meterline could take another ${formatUsd(committed.extraMonthlySavings)} a month off`,
      text: `Meterline sells LLM capacity at an assumed ${committed.discount * 100}% below list price if you commit to a volume, and its gateway sends easy requests to small models for you. On top of the changes above, that would bring your bill to ${formatUsd(committed.monthlyCost)} a month. We keep this out of your savings figure because it depends on a contract.`,
      buttons: [
        { kind: "call", label: "Email my report and ask for a call" },
        { kind: "report", label: "Just email my report" },
      ],
    };
  }
  return {
    heading: "Keep this report",
    text: "We will email you the link, so you can come back to it or forward it to whoever owns the bill.",
    buttons: [{ kind: "report", label: "Email me this report" }],
  };
}

export function KeepReport({ report, workload, reportId, onSaved }: KeepReportProps) {
  const [failure, setFailure] = useState("");
  const [done, setDone] = useState("");
  const [isPending, startTransition] = useTransition();
  const email = useRef<HTMLInputElement>(null);
  const offer = offerFor(report);
  const isLarge = report.verdict === "large";

  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const fields = {
      ...Object.fromEntries(new FormData(event.currentTarget)),
      kind: button?.value ?? offer.buttons[0].kind,
    };
    setFailure("");
    startTransition(async () => {
      try {
        const result = await keepReport({ workload, reportId, fields });
        if (!result.ok) {
          setFailure(result.message);
          email.current?.focus();
          return;
        }
        onSaved(result.id);
        setDone(
          result.email === "sent"
            ? "Done. Check your inbox for the link."
            : "Saved, but the email could not be sent. Copy the public link above so you do not lose the report.",
        );
      } catch {
        setFailure(UNREACHABLE);
      }
    });
  }

  return (
    <section
      aria-labelledby="keep-heading"
      className={`rounded-md border bg-sheet p-5 sm:p-8 ${isLarge ? "border-2 border-ink" : "border-rule"}`}
    >
      <h3 id="keep-heading" className={`font-bold tracking-tight text-balance ${isLarge ? "text-3xl" : "text-2xl"}`}>
        {offer.heading}
      </h3>
      <p className="mt-2 max-w-[68ch] text-pretty">{offer.text}</p>

      {done ? (
        <p role="status" className="mt-5 text-xl font-semibold">
          {done}
        </p>
      ) : (
        <form noValidate onSubmit={submit} className="mt-5">
          <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1.5 block font-semibold">Email</span>
              <input
                ref={email}
                className="field"
                type="email"
                name="email"
                autoComplete="email"
                maxLength={254}
                required
                aria-invalid={failure ? true : undefined}
                aria-describedby="keep-failure"
              />
            </label>
            <Optional label="Company" name="company" autoComplete="organization" />
            <Optional label="Your role" name="role" autoComplete="organization-title" />
            <label className="block">
              <span className="mb-1.5 block font-semibold">
                LLM spend a month <span className="font-normal text-soft">(optional)</span>
              </span>
              <select className="field" name="spendBand" defaultValue="">
                <option value="">Rather not say</option>
                {SPEND_BANDS.map((band) => (
                  <option key={band}>{band}</option>
                ))}
              </select>
            </label>
          </div>
          {/* People never see this field. Bots fill it in and give themselves away. */}
          <div aria-hidden="true" className="absolute -left-[9999px]">
            <label>
              Website
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
            {offer.buttons.map(({ kind, label }, index) => (
              <button
                key={kind}
                type="submit"
                name="kind"
                value={kind}
                className={index === 0 ? "button-main" : "button-quiet min-h-13"}
                aria-disabled={isPending}
              >
                {isPending && index === 0 ? "Sending…" : label}
              </button>
            ))}
          </div>
          <p id="keep-failure" role="alert" className={failure ? "mt-4 font-semibold text-excess" : "sr-only"}>
            {failure}
          </p>
          <p className="mt-4 max-w-prose text-pretty text-base text-soft">
            Saving also makes a public link, without your email, company or job names. Every email we
            send has a link that deletes your details.
          </p>
        </form>
      )}
    </section>
  );
}

function Optional({ label, name, autoComplete }: { label: string; name: string; autoComplete: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-semibold">
        {label} <span className="font-normal text-soft">(optional)</span>
      </span>
      <input className="field" name={name} autoComplete={autoComplete} maxLength={100} />
    </label>
  );
}
