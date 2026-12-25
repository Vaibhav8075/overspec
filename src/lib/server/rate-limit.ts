import "server-only";
import { createHmac } from "node:crypto";
import { isIPv6 } from "node:net";
import type { Database } from "./database";

export interface Limit {
  name: string;
  hits: number;
  windowMinutes: number;
}

export const LIMITS = {
  intakeBurst: { name: "intake-burst", hits: 5, windowMinutes: 10 },
  intakeDaily: { name: "intake-daily", hits: 20, windowMinutes: 1440 },
  share: { name: "share", hits: 20, windowMinutes: 60 },
  lead: { name: "lead", hits: 5, windowMinutes: 60 },
  /** Per address, so nobody can use the form to flood someone else's inbox. */
  emailAddress: { name: "email-address", hits: 3, windowMinutes: 1440 },
} satisfies Record<string, Limit>;

/** A home or office usually owns a whole /64 of IPv6 addresses, so count it as one visitor. */
export function visitorNetwork(ip: string): string {
  if (!isIPv6(ip)) return ip;
  const [head, tail] = ip.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const zeros = tail === undefined ? [] : Array<string>(Math.max(0, 8 - left.length - right.length)).fill("0");
  return [...left, ...zeros, ...right]
    .slice(0, 4)
    .map((group) => group.toLowerCase().replace(/^0+(?=.)/, ""))
    .join(":");
}

/** We store a keyed hash that changes daily, never the address itself. */
export function visitorKey(value: string, secret: string, now: Date): string {
  const day = now.toISOString().slice(0, 10);
  return createHmac("sha256", secret).update(`${day} ${value}`).digest("base64url").slice(0, 22);
}

/**
 * Counts one hit and says whether it is allowed. The insert and the check are a
 * single statement, so two requests at the same moment cannot both take the last slot.
 */
export async function takeSlot(database: Database, limit: Limit, visitor: string, now: Date): Promise<boolean> {
  const length = limit.windowMinutes * 60_000;
  const windowStart = new Date(Math.floor(now.getTime() / length) * length);
  const [row] = await database.query<{ hits: number }>(
    `insert into rate_limits (bucket, window_start, hits) values ($1, $2, 1)
     on conflict (bucket, window_start) do update set hits = rate_limits.hits + 1
     returning hits`,
    [`${limit.name}:${visitor}`, windowStart.toISOString()],
  );
  if (row.hits === 1) {
    // Someone's first hit in a window is a cheap moment to clear out old rows.
    await database.query("delete from rate_limits where window_start < $1", [
      new Date(now.getTime() - 2 * 86_400_000).toISOString(),
    ]);
  }
  return row.hits <= limit.hits;
}
