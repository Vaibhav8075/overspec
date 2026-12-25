import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OpenSetup } from "@/components/open-setup";
import { ReportDetails, ReportFigures } from "@/components/report";
import { SiteFrame } from "@/components/site-frame";
import { lineToDraft } from "@/lib/form/draft";
import { reportHeadline } from "@/lib/report/messages";
import { getSharedReport } from "@/lib/server/shared-report";

/**
 * Wait for the report instead of showing an empty frame first. Next has sent a 200 by the
 * time a wrong link is noticed, so that page relies on the noindex tag Next adds.
 */
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/r/[id]">): Promise<Metadata> {
  const shared = await getSharedReport((await params).id);
  if (!shared) return { title: "Report not found, Overspec" };
  const title = reportHeadline(shared.view);
  const description = "See which model, caching and batch changes get it there, then check your own bill. Free, no login.";
  return {
    title: `${title}, Overspec`,
    description,
    // Shared by link only: these pages describe someone's setup, so search engines stay out.
    robots: { index: false },
    openGraph: { title, description, type: "article", siteName: "Overspec" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SharedReportPage({ params }: PageProps<"/r/[id]">) {
  const shared = await getSharedReport((await params).id);
  if (!shared) notFound();
  const { view, workload } = shared;

  return (
    <SiteFrame>
      <main>
        <h1 className="max-w-[22ch] pt-8 text-[clamp(2rem,1.5rem+2.2vw,3.25rem)] leading-[1.05] font-bold tracking-tight text-balance lg:pt-12">
          {reportHeadline(view)}
        </h1>
        <p className="mt-4 max-w-prose text-xl text-pretty">
          Someone checked their setup with Overspec and shared the result.
        </p>
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <Link href="/#workload" className="button-main">
            Check my own bill
          </Link>
          <OpenSetup draft={workload.map(lineToDraft)} className="button-quiet min-h-13">
            Start from this setup
          </OpenSetup>
        </div>

        <div className="mt-14 mb-14 border-t border-ink pt-10">
          <h2 className="sr-only">The figures</h2>
          <ReportFigures report={view} />
        </div>
        <ReportDetails report={view} />

        <section className="mt-16 rounded-md border-2 border-ink bg-sheet p-5 sm:p-8">
          <h2 className="text-3xl font-bold tracking-tight text-balance">Is yours overspecced too?</h2>
          <p className="mt-2 max-w-prose text-pretty">
            Describe your workload and see the same breakdown in about a minute. No login, and no email
            needed to see your result.
          </p>
          <Link href="/#workload" className="button-main mt-5">
            Check my own bill
          </Link>
        </section>
      </main>
    </SiteFrame>
  );
}
