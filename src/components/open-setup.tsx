"use client";

import { useRouter } from "next/navigation";
import type { Draft } from "@/lib/form/draft";
import { openInForm } from "@/lib/form/draft-store";

/** Carries a shared setup into the visitor's own form, where they can change it. */
export function OpenSetup({ draft, className, children }: { draft: Draft; className: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        openInForm(draft);
        router.push("/#workload");
      }}
    >
      {children}
    </button>
  );
}
