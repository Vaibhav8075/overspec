import "server-only";
import type { Database } from "./database";

/**
 * The most the intake may cost in a day, in millionths of a dollar. The brief allows
 * $5. One dollar still covers hundreds of descriptions and leaves room for mistakes.
 */
export const DAILY_CAP_MICRO_USD = 1_000_000;

const dayOf = (now: Date) => now.toISOString().slice(0, 10);

/**
 * Sets aside the most a call could cost before it is made. Checking and adding happen
 * in one statement, so a burst of requests cannot slip past the cap together.
 */
export async function reserveSpend(database: Database, microUsd: number, now: Date): Promise<boolean> {
  if (microUsd > DAILY_CAP_MICRO_USD) return false;
  const reserved = await database.query(
    `insert into llm_spend (day, micro_usd) values ($1, $2)
     on conflict (day) do update set micro_usd = llm_spend.micro_usd + excluded.micro_usd
     where llm_spend.micro_usd + excluded.micro_usd <= $3
     returning micro_usd`,
    [dayOf(now), microUsd, DAILY_CAP_MICRO_USD],
  );
  return reserved.length > 0;
}

/** Gives back what was set aside but not used, once the real cost is known. */
export async function settleSpend(database: Database, reserved: number, actual: number, now: Date): Promise<void> {
  await database.query("update llm_spend set micro_usd = micro_usd - $2 where day = $1", [
    dayOf(now),
    Math.max(0, reserved - actual),
  ]);
}
