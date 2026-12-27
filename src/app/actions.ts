"use server";

import { headers } from "next/headers";
import { MODELS } from "@/lib/catalogue/models";
import { MODEL_TIERS } from "@/lib/catalogue/tiers";
import { workloadSchema } from "@/lib/domain/workload";
import { UnknownModelError } from "@/lib/engine/baseline";
import { MAX_DESCRIPTION } from "@/lib/intake/schema";
import { buildReportView, type ReportView } from "@/lib/report/view";
import { getDatabase, type Database } from "@/lib/server/database";
import { composeEmail, sendEmail, type SendResult } from "@/lib/server/email";
import { claudeFromEnvironment, fillFromDescription, type IntakeFailure, type IntakeResult } from "@/lib/server/intake";
import { deleteLead, leadSchema, saveLead } from "@/lib/server/leads";
import { LIMITS, takeSlot, visitorKey, visitorNetwork } from "@/lib/server/rate-limit";
import { findReport, saveReport } from "@/lib/server/reports";
import { siteUrl } from "@/lib/server/site";

/*
 * Everything the browser can ask the server to do. Anyone can call these directly,
 * so each one checks its input again and none of them throws for a foreseeable reason.
 */

type Failure = { ok: false; message: string };

const BAD_NUMBERS = "Some of these numbers could not be read. Check the form and try again.";
const MODEL_GONE = "One of these models left our price list. Reload the page and choose another.";
const NOT_SET_UP = "Saving reports is switched off right now. Your result on this page is not affected.";
const TOO_MANY = "That is a lot of requests from your network. Try again in an hour.";
const BROKE = "Something went wrong on our side. Your result is still here, so try again in a minute.";

/** The visitor's address as Vercel reports it, turned into a key that changes daily. */
async function visitor(now: Date): Promise<string> {
  const list = await headers();
  const ip = list.get("x-real-ip") ?? list.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  // The connection string is already a secret, so it doubles as the hashing key.
  return visitorKey(visitorNetwork(ip), process.env.DATABASE_URL ?? "", now);
}

/** Runs a step that needs the database, and turns any failure into a message. */
async function withDatabase<Result>(
  work: (database: Database, now: Date) => Promise<Result | Failure>,
): Promise<Result | Failure> {
  try {
    const database = await getDatabase();
    if (!database) return { ok: false, message: NOT_SET_UP };
    return await work(database, new Date());
  } catch (error) {
    if (error instanceof UnknownModelError) return { ok: false, message: MODEL_GONE };
    console.error("Database step failed:", error instanceof Error ? error.name : "unknown error");
    return { ok: false, message: BROKE };
  }
}

/** Prices a workload on the server, so the browser never downloads the catalogue. */
export async function priceWorkload(input: unknown): Promise<{ ok: true; report: ReportView } | Failure> {
  const parsed = workloadSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: BAD_NUMBERS };
  try {
    return { ok: true, report: buildReportView(parsed.data, MODELS, MODEL_TIERS) };
  } catch (error) {
    if (error instanceof UnknownModelError) return { ok: false, message: MODEL_GONE };
    throw error;
  }
}

const INTAKE_MESSAGES: Record<IntakeFailure, string> = {
  off: "Reading descriptions is switched off right now. Fill in the form below instead.",
  "too-many": "You have used this several times in a short while. Fill in the form below, or try again in 10 minutes.",
  "cap-reached": "This feature has reached its spending limit for today. Fill in the form below, or come back tomorrow.",
  failed: "We could not read that description. Try again, or fill in the form below.",
  "nothing-found": "We could not find a use of an LLM in that text. Say which model you use, for what, and how often.",
};

/** Turns a plain-English description into form lines for the person to check. */
export async function describeWorkload(
  input: unknown,
): Promise<{ ok: true; lines: Extract<IntakeResult, { ok: true }>["lines"] } | Failure> {
  const text = typeof input === "string" ? input.trim() : "";
  if (text.length < 10) return { ok: false, message: "Write a sentence or two about what you use LLMs for." };
  if (text.length > MAX_DESCRIPTION) {
    return { ok: false, message: `Keep it under ${MAX_DESCRIPTION.toLocaleString("en-US")} characters.` };
  }
  const now = new Date();
  try {
    const database = await getDatabase();
    // Vercel puts a fresh token on each request, so it is read here and never kept.
    const ask = claudeFromEnvironment((await headers()).get("x-vercel-oidc-token"));
    const result = await fillFromDescription(text, await visitor(now), { database, ask, now });
    return result.ok ? result : { ok: false, message: INTAKE_MESSAGES[result.reason] };
  } catch (error) {
    console.error("Intake failed:", error instanceof Error ? error.name : "unknown error");
    return { ok: false, message: INTAKE_MESSAGES.failed };
  }
}

/** Saves a public copy of the result, without the names of the jobs. */
export async function shareReport(input: unknown): Promise<{ ok: true; id: string } | Failure> {
  const parsed = workloadSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: BAD_NUMBERS };
  return withDatabase(async (database, now) => {
    if (!(await takeSlot(database, LIMITS.share, await visitor(now), now))) return { ok: false, message: TOO_MANY };
    const { id } = await saveReport(database, parsed.data);
    return { ok: true as const, id };
  });
}

export interface LeadRequest {
  workload: unknown;
  /** Present when this result already has a public link. */
  reportId?: string;
  /** What was typed in the form. `website` is a hidden trap that only bots fill in. */
  fields: Record<string, unknown>;
}

/** Keeps a report for someone who left an address, and emails them the link. */
export async function keepReport({
  workload,
  reportId,
  fields,
}: LeadRequest): Promise<{ ok: true; id: string; email: SendResult } | Failure> {
  const parsed = workloadSchema.safeParse(workload);
  if (!parsed.success) return { ok: false, message: BAD_NUMBERS };
  const lead = leadSchema.safeParse(fields);
  if (!lead.success) {
    const onEmail = lead.error.issues.some((issue) => issue.path[0] === "email");
    return { ok: false, message: onEmail ? "Enter an email address, such as ann@example.com." : "Shorten the optional answers." };
  }
  if (fields.website) return { ok: false, message: BROKE };

  return withDatabase(async (database, now) => {
    if (!(await takeSlot(database, LIMITS.lead, await visitor(now), now))) return { ok: false, message: TOO_MANY };
    const existing = typeof reportId === "string" ? await findReport(database, reportId) : undefined;
    const report = existing ?? (await saveReport(database, parsed.data));
    const token = await saveLead(database, lead.data, report.id);

    const address = visitorKey(lead.data.email, process.env.DATABASE_URL ?? "", now);
    if (!(await takeSlot(database, LIMITS.emailAddress, address, now))) {
      return { ok: true as const, id: report.id, email: "failed" as const };
    }
    const message = composeEmail({
      kind: lead.data.kind,
      view: report.view,
      reportUrl: `${siteUrl()}/r/${report.id}`,
      deleteUrl: `${siteUrl()}/delete/${token}`,
    });
    return { ok: true as const, id: report.id, email: await sendEmail(lead.data.email, message) };
  });
}

export async function deleteDetails(token: unknown): Promise<{ ok: true } | Failure> {
  if (typeof token !== "string" || !/^[\w-]{32}$/.test(token)) {
    return { ok: false, message: "This link is not complete. Copy it again from the email." };
  }
  return withDatabase(async (database) =>
    (await deleteLead(database, token))
      ? { ok: true as const }
      : { ok: false, message: "There is nothing left to delete for this link." },
  );
}
