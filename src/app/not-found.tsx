import type { Metadata } from "next";
import Link from "next/link";
import { SiteFrame } from "@/components/site-frame";

export const metadata: Metadata = { title: "Page not found, Overspec" };

export default function NotFound() {
  return (
    <SiteFrame>
      <main className="py-16">
        <h1 className="text-5xl font-bold tracking-tight">There is nothing at this address</h1>
        <p className="mt-4 max-w-prose text-xl text-pretty">
          If you followed a link to a report, part of it may be missing. Ask for the link again, or check
          your own bill.
        </p>
        <Link href="/#workload" className="button-main mt-6">
          Check my own bill
        </Link>
      </main>
    </SiteFrame>
  );
}
