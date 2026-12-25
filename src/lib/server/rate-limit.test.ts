import { beforeAll, describe, expect, it } from "vitest";
import type { Database } from "./database";
import { takeSlot, visitorKey, visitorNetwork } from "./rate-limit";
import { createTestDatabase } from "./test-database";

const LIMIT = { name: "test", hits: 3, windowMinutes: 10 };
const NOON = new Date("2026-12-25T12:00:00Z");
const later = (minutes: number) => new Date(NOON.getTime() + minutes * 60_000);

describe("takeSlot", () => {
  let database: Database;
  beforeAll(async () => {
    database = await createTestDatabase();
  });

  it("allows the limit, refuses the next, and starts again in a new window", async () => {
    const results = [];
    for (let hit = 0; hit < 4; hit++) results.push(await takeSlot(database, LIMIT, "ann", NOON));
    expect(results).toEqual([true, true, true, false]);
    expect(await takeSlot(database, LIMIT, "ben", NOON)).toBe(true);
    expect(await takeSlot(database, LIMIT, "ann", later(10))).toBe(true);
  });

  it("gives out no extra slots when requests arrive together", async () => {
    const results = await Promise.all(Array.from({ length: 10 }, () => takeSlot(database, LIMIT, "crowd", NOON)));
    expect(results.filter(Boolean)).toHaveLength(LIMIT.hits);
  });

  it("clears out rows that are more than two days old", async () => {
    await takeSlot(database, LIMIT, "ann", later(60 * 24 * 3));
    const old = await database.query("select 1 from rate_limits where window_start < $1", [later(60 * 24).toISOString()]);
    expect(old).toHaveLength(0);
  });
});

describe("visitor keys", () => {
  it("treats one IPv6 network as one visitor", () => {
    expect(visitorNetwork("2001:db8:12:34:aaaa::1")).toBe(visitorNetwork("2001:0db8:0012:0034:bbbb:1:2:3"));
    expect(visitorNetwork("2001:db8:12:35::1")).not.toBe(visitorNetwork("2001:db8:12:34::1"));
    expect(visitorNetwork("203.0.113.7")).toBe("203.0.113.7");
  });

  it("hides the address and cannot be linked from one day to the next", () => {
    const today = visitorKey("203.0.113.7", "secret", NOON);
    expect(today).not.toContain("203");
    expect(visitorKey("203.0.113.7", "secret", later(5))).toBe(today);
    expect(visitorKey("203.0.113.7", "secret", later(60 * 24))).not.toBe(today);
  });
});
