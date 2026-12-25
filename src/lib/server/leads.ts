import "server-only";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { LEAD_KINDS, SPEND_BANDS } from "../domain/lead";
import type { Database } from "./database";

const optionalText = z
  .string()
  .trim()
  .max(100)
  .transform((text) => text || null);

export const leadSchema = z.object({
  kind: z.enum(LEAD_KINDS),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  company: optionalText,
  role: optionalText,
  spendBand: z.enum([...SPEND_BANDS, ""]).transform((band) => band || null),
});

export type Lead = z.infer<typeof leadSchema>;

/** Returns a private token that lets the person delete their details later. */
export async function saveLead(database: Database, lead: Lead, reportId: string): Promise<string> {
  const token = randomBytes(24).toString("base64url");
  await database.query(
    `insert into leads (token, kind, email, company, role, spend_band, report_id)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [token, lead.kind, lead.email, lead.company, lead.role, lead.spendBand, reportId],
  );
  return token;
}

/** Deletes every record held for the address behind this token. */
export async function deleteLead(database: Database, token: string): Promise<boolean> {
  const deleted = await database.query(
    "delete from leads where email = (select email from leads where token = $1) returning token",
    [token],
  );
  return deleted.length > 0;
}
