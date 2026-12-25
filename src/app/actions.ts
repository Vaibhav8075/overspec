"use server";

import { MODELS } from "@/lib/catalogue/models";
import { MODEL_TIERS } from "@/lib/catalogue/tiers";
import { workloadSchema } from "@/lib/domain/workload";
import { UnknownModelError } from "@/lib/engine/baseline";
import { buildReportView, type ReportView } from "@/lib/report/view";

export type PriceResult = { ok: true; report: ReportView } | { ok: false; message: string };

/**
 * Prices a workload on the server, so the browser never downloads the catalogue
 * or the evidence behind it. Input is checked again because anyone can call this.
 */
export async function priceWorkload(input: unknown): Promise<PriceResult> {
  const parsed = workloadSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Some of these numbers could not be read. Check the form and try again." };
  }
  try {
    return { ok: true, report: buildReportView(parsed.data, MODELS, MODEL_TIERS) };
  } catch (error) {
    if (error instanceof UnknownModelError) {
      return { ok: false, message: "One of these models left our price list. Reload the page and choose another." };
    }
    throw error;
  }
}
