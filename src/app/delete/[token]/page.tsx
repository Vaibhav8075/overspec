import type { Metadata } from "next";
import { Suspense } from "react";
import { DeleteDetails } from "@/components/delete-details";
import { SiteFrame } from "@/components/site-frame";

export const metadata: Metadata = {
  title: "Delete my details, Overspec",
  robots: { index: false },
  // The address contains a private token, so do not pass it on to other sites.
  referrer: "no-referrer",
};

async function DeleteButton({ params }: { params: Promise<{ token: string }> }) {
  return <DeleteDetails token={(await params).token} />;
}

export default function DeletePage({ params }: PageProps<"/delete/[token]">) {
  return (
    <SiteFrame>
      <main className="py-16">
        <h1 className="text-5xl font-bold tracking-tight">Delete my details</h1>
        <p className="mt-4 max-w-prose text-xl text-pretty">
          This removes your email, company, role and spend from our records, for every report you saved
          with the same address. The public reports stay, because they do not contain any of that.
        </p>
        <Suspense>
          <DeleteButton params={params} />
        </Suspense>
      </main>
    </SiteFrame>
  );
}
