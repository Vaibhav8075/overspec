import { useState, useTransition, type Ref } from "react";
import { shareReport } from "@/app/actions";
import type { Workload } from "@/lib/domain/workload";
import { shareMessage } from "@/lib/report/messages";
import type { ReportView } from "@/lib/report/view";
import { KeepReport } from "./keep-report";
import { ReportDetails, ReportFigures } from "./report";
import { ShareLink } from "./share-link";

interface YourReportProps {
  report: ReportView;
  workload: Workload;
  /** True when the form has changed since these figures were worked out. */
  outOfDate: boolean;
  /** Lets the form move focus here when a new result arrives. */
  headingRef: Ref<HTMLHeadingElement>;
}

/** The result on the home page, right under the form that produced it. */
export function YourReport({ report, workload, outOfDate, headingRef }: YourReportProps) {
  const [sharedId, setSharedId] = useState<string>();
  const keep = <KeepReport report={report} workload={workload} reportId={sharedId} onSaved={setSharedId} />;

  return (
    <section aria-labelledby="report-heading" className="mt-20 border-t border-ink pt-10">
      <h2 id="report-heading" ref={headingRef} tabIndex={-1} className="text-3xl font-bold tracking-tight">
        {report.verdict === "efficient" ? "Your setup is already lean" : "Your bill, marked up"}
      </h2>
      {outOfDate && (
        <p className="mt-3 border-l-4 border-excess pl-3 font-semibold">
          You have changed the form since. Work out the bill again to update these figures.
        </p>
      )}
      <div className="mt-8">
        <ReportFigures report={report} />
      </div>
      <div className="mt-8 mb-14">
        {sharedId ? (
          <ShareLink url={`${window.location.origin}/r/${sharedId}`} message={shareMessage(report)} />
        ) : (
          <MakeLink workload={workload} onShared={setSharedId} />
        )}
      </div>
      {report.verdict === "large" && <div className="mb-14">{keep}</div>}
      <ReportDetails report={report} />
      {report.verdict !== "large" && <div className="mt-14">{keep}</div>}
    </section>
  );
}

function MakeLink({ workload, onShared }: { workload: Workload; onShared: (id: string) => void }) {
  const [failure, setFailure] = useState("");
  const [isPending, startTransition] = useTransition();

  function share() {
    if (isPending) return;
    setFailure("");
    startTransition(async () => {
      try {
        const result = await shareReport(workload);
        if (result.ok) onShared(result.id);
        else setFailure(result.message);
      } catch {
        setFailure("The link could not be made. Check your connection and try again.");
      }
    });
  }

  return (
    <>
      <div className="flex flex-col gap-x-5 gap-y-3 sm:flex-row sm:items-center">
        <button type="button" className="button-quiet min-h-13 shrink-0" onClick={share} aria-disabled={isPending}>
          {isPending ? "Making the link…" : "Get a public link"}
        </button>
        <p className="max-w-prose text-pretty text-base leading-snug text-soft">
          Shows models, volumes and savings. Leaves out the names you gave your jobs.
        </p>
      </div>
      <p role="alert" className={failure ? "mt-3 font-semibold text-excess" : "sr-only"}>
        {failure}
      </p>
    </>
  );
}
