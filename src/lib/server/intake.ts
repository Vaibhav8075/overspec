import "server-only";
import { MODELS } from "../catalogue/models";
import type { DraftLine } from "../form/draft";
import { wrapDescription } from "../intake/prompt";
import { readIntake } from "../intake/read";
import { describeFailure, worstCaseCost, type AskModel, type Reply } from "./ask-model";
import type { Database } from "./database";
import { LIMITS, takeSlot } from "./rate-limit";
import { reserveSpend, settleSpend } from "./spend";

export type IntakeFailure = "off" | "too-many" | "cap-reached" | "failed" | "nothing-found";
export type IntakeResult = { ok: true; lines: DraftLine[] } | { ok: false; reason: IntakeFailure };

/**
 * Description in, form lines out. Every way this can go wrong ends in a reason the
 * form can explain, and the form itself keeps working.
 */
export async function fillFromDescription(
  description: string,
  visitor: string,
  { database, ask, now }: { database: Database | undefined; ask: AskModel | undefined; now: Date },
): Promise<IntakeResult> {
  // Without the database there is no way to hold the spending cap, so do not spend.
  if (!database || !ask) return { ok: false, reason: "off" };
  for (const limit of [LIMITS.intakeBurst, LIMITS.intakeDaily]) {
    if (!(await takeSlot(database, limit, visitor, now))) return { ok: false, reason: "too-many" };
  }

  const message = wrapDescription(description);
  const reserved = worstCaseCost(message);
  if (!(await reserveSpend(database, reserved, now))) return { ok: false, reason: "cap-reached" };

  let reply: Reply;
  try {
    reply = await ask(message);
  } catch (error) {
    // Keep the money set aside: a call that timed out may still be billed.
    console.error("Intake call failed:", describeFailure(error));
    return { ok: false, reason: "failed" };
  }
  await settleSpend(database, reserved, reply.costMicroUsd, now);

  const reading = readIntake(reply.text, description, MODELS);
  if (reading.ok) return reading;
  return { ok: false, reason: reading.reason === "invalid" ? "failed" : "nothing-found" };
}
