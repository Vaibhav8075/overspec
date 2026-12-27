import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Database } from "./database";
import { chooseAccess, fillFromDescription, worstCaseCost, type AskModel } from "./intake";
import { LIMITS } from "./rate-limit";
import { DAILY_CAP_MICRO_USD, reserveSpend, settleSpend } from "./spend";
import { createTestDatabase } from "./test-database";

const now = new Date("2026-12-25T12:00:00Z");
const TEXT = "Support bot on GPT-4o, 40k requests a month";
const REPLY = JSON.stringify({
  jobs: [
    {
      name: "Support chat",
      model: { value: "gpt-4o", stated: true },
      kindOfWork: { value: "chat", stated: true },
      volume: { amount: 40_000, per: "month", callsEach: 1, stated: true, quote: "40k requests a month" },
      inputTokens: { value: 1_000, stated: false },
      outputTokens: { value: 300, stated: false },
      quality: { value: "good-enough", stated: false },
      repeatedInput: { value: 0, stated: false, quote: "" },
      canWaitPercent: { value: 0, stated: false },
    },
  ],
});
const answers = (text: string, costMicroUsd = 900): AskModel => vi.fn(async () => ({ text, costMicroUsd }));

let database: Database;
beforeAll(async () => {
  database = await createTestDatabase();
});
beforeEach(async () => {
  await database.query("truncate llm_spend, rate_limits");
});

async function spent(): Promise<number> {
  const [row] = await database.query<{ micro_usd: number | string }>("select micro_usd from llm_spend");
  return Number(row?.micro_usd ?? 0);
}

describe("fillFromDescription", () => {
  it("returns form lines and records what the call really cost", async () => {
    const result = await fillFromDescription(TEXT, "ann", { database, ask: answers(REPLY), now });
    expect(result).toMatchObject({ ok: true, lines: [{ modelId: "gpt-4o", requestsPerMonth: "40,000" }] });
    expect(await spent()).toBe(900);
  });

  it("falls back when the reply is unusable or the call throws", async () => {
    const broken = await fillFromDescription(TEXT, "ann", { database, ask: answers("not json"), now });
    const down = await fillFromDescription(TEXT, "ann", { database, ask: () => Promise.reject(new Error("timeout")), now });
    expect([broken, down]).toEqual([
      { ok: false, reason: "failed" },
      { ok: false, reason: "failed" },
    ]);
  });

  it("is off, and spends nothing, without a key or without a database", async () => {
    const ask = answers(REPLY);
    expect(await fillFromDescription(TEXT, "ann", { database, ask: undefined, now })).toEqual({ ok: false, reason: "off" });
    expect(await fillFromDescription(TEXT, "ann", { database: undefined, ask, now })).toEqual({ ok: false, reason: "off" });
    expect(ask).not.toHaveBeenCalled();
  });

  it("stops one visitor after a burst without calling the model", async () => {
    const ask = answers(REPLY);
    for (let hit = 0; hit < LIMITS.intakeBurst.hits; hit++) await fillFromDescription(TEXT, "ann", { database, ask, now });
    expect(await fillFromDescription(TEXT, "ann", { database, ask, now })).toEqual({ ok: false, reason: "too-many" });
    expect(ask).toHaveBeenCalledTimes(LIMITS.intakeBurst.hits);
  });

  it("does not call the model once the daily cap is used up", async () => {
    await reserveSpend(database, DAILY_CAP_MICRO_USD, now);
    const ask = answers(REPLY);
    expect(await fillFromDescription(TEXT, "ann", { database, ask, now })).toEqual({ ok: false, reason: "cap-reached" });
    expect(ask).not.toHaveBeenCalled();
  });
});

describe("chooseAccess", () => {
  it("prefers an Anthropic key and calls Anthropic directly", () => {
    const access = chooseAccess("key", "token");
    expect(access).toMatchObject({ apiKey: "key" });
    expect(access?.baseURL).toBeUndefined();
  });

  it("uses Vercel's token only with Vercel's address, never with Anthropic's", () => {
    expect(chooseAccess(undefined, "token")).toEqual({
      apiKey: "token",
      baseURL: "https://ai-gateway.vercel.sh",
      model: "mistral/mistral-5-nano",
      pricedAs: "mistral-5-nano",
    });
  });

  it("is off with neither", () => {
    expect(chooseAccess(undefined, undefined)).toBeUndefined();
    expect(chooseAccess("", "")).toBeUndefined();
  });
});

describe("the daily cap", () => {
  it("holds when many requests arrive at once", async () => {
    const tenth = DAILY_CAP_MICRO_USD / 10;
    const results = await Promise.all(Array.from({ length: 25 }, () => reserveSpend(database, tenth, now)));
    expect(results.filter(Boolean)).toHaveLength(10);
    expect(await spent()).toBe(DAILY_CAP_MICRO_USD);
  });

  it("gives back only what was not used, and starts again the next day", async () => {
    await reserveSpend(database, DAILY_CAP_MICRO_USD, now);
    await settleSpend(database, DAILY_CAP_MICRO_USD, DAILY_CAP_MICRO_USD - 500, now);
    expect(await reserveSpend(database, 501, now)).toBe(false);
    expect(await reserveSpend(database, 500, now)).toBe(true);
    expect(await reserveSpend(database, 500, new Date("2026-12-26T00:00:01Z"))).toBe(true);
  });

  it("leaves room for at least 200 of the longest descriptions a day", () => {
    expect(DAILY_CAP_MICRO_USD / worstCaseCost("x".repeat(2_000))).toBeGreaterThan(200);
  });
});
