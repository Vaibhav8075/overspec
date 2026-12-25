import { PriceSpread } from "@/components/price-spread";
import { WorkloadForm } from "@/components/workload-form";
import { MODELS } from "@/lib/catalogue/models";
import { priceSources } from "@/lib/form/bill";
import { lineToDraft } from "@/lib/form/draft";
import { EXAMPLE_WORKLOAD } from "@/lib/form/example";
import { groupModels } from "@/lib/form/model-groups";

// One provider's current flagship, mid-size and small model, for the drawing.
const SPREAD_IDS = ["gpt-6.3-astra", "gpt-6.2-sol", "gpt-6-luna"];

export default function Home() {
  const modelGroups = groupModels(MODELS);
  const spread = MODELS.filter((model) => SPREAD_IDS.includes(model.id));

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-8">
      <header className="flex items-baseline justify-between gap-4 py-5">
        <p className="text-2xl font-bold tracking-tight">Overspec</p>
        <p className="text-soft">Free, from Meterline</p>
      </header>

      <main>
        <div className="grid gap-x-14 gap-y-10 pt-8 pb-14 lg:grid-cols-2 lg:pt-12">
          <div>
            <h1 className="text-[clamp(2.75rem,1.9rem+4vw,4.75rem)] leading-[0.98] font-bold tracking-[-0.02em] text-balance">
              Is your LLM overspecced for the job?
            </h1>
            <p className="mt-6 max-w-[34rem] text-xl leading-normal text-pretty">
              It is easy to pick a big model at launch and never look again. Tell Overspec what you
              send it, and see what each job costs you a month at today&rsquo;s list prices.
            </p>
            <p className="mt-4 text-xl font-semibold text-pretty">
              No login. No email needed to see your result.
            </p>
            {/* On a phone the drawing pushes the form down, so offer a way straight to it. */}
            <a href="#workload" className="button-main mt-6 lg:hidden">
              Enter my workload
            </a>
          </div>
          <PriceSpread models={spread} />
        </div>

        <WorkloadForm modelGroups={modelGroups} example={EXAMPLE_WORKLOAD.map(lineToDraft)} />

        <div className="mt-20 grid gap-x-12 gap-y-10 border-t border-rule pt-10 md:grid-cols-2">
          <section>
            <h2 className="text-2xl font-bold tracking-tight">Where the prices come from</h2>
            <p className="mt-2 max-w-prose text-pretty">
              Each provider&rsquo;s own pricing page, so you can check them:{" "}
              {priceSources(MODELS).map((source, index) => (
                <span key={source.provider}>
                  {index > 0 && ", "}
                  <a href={source.url} rel="noopener">
                    {source.provider}
                  </a>
                </span>
              ))}
              . The sums are plain arithmetic, tokens times price. No model is asked to guess them.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-bold tracking-tight">What happens to what you type</h2>
            <p className="mt-2 max-w-prose text-pretty">
              It stays in this browser, so it is still here after a reload. When you ask for the
              bill, the numbers go to our server to be priced and are not stored there.
            </p>
          </section>
        </div>
      </main>

      <footer className="mt-14 border-t border-rule py-8 text-soft">
        <p className="max-w-prose text-pretty">
          Overspec is a free tool from Meterline, which sells discounted LLM capacity and routes
          requests to cheaper models. Meterline is a fictional company, invented for this project.
        </p>
      </footer>
    </div>
  );
}
