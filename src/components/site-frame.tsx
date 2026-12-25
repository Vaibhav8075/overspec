import Link from "next/link";

/** The header and footer every page shares. */
export function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-8">
      <header className="flex items-baseline justify-between gap-4 py-5">
        <Link href="/" className="text-2xl font-bold tracking-tight no-underline">
          Overspec
        </Link>
        <p className="text-soft">Free, from Meterline</p>
      </header>
      {children}
      <footer className="mt-14 border-t border-rule py-8 text-soft">
        <p className="max-w-prose text-pretty">
          Overspec is a free tool from Meterline, which sells discounted LLM capacity and routes
          requests to cheaper models. Meterline is a fictional company, invented for this project.
        </p>
      </footer>
    </div>
  );
}
