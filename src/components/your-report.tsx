import type { Ref } from "react";
import type { ReportView } from "@/lib/report/view";
import { ReportDetails, ReportFigures } from "./report";

interface YourReportProps {
  report: ReportView;
  /** True when the form has changed since these figures were worked out. */
  outOfDate: boolean;
  /** Lets the form move focus here when a new result arrives. */
  headingRef: Ref<HTMLHeadingElement>;
}

/** The result on the home page, right under the form that produced it. */
export function YourReport({ report, outOfDate, headingRef }: YourReportProps) {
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
      <div className="mt-8 mb-14">
        <ReportFigures report={report} />
      </div>
      <ReportDetails report={report} />
    </section>
  );
}
