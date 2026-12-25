import { beforeAll, describe, expect, it } from "vitest";
import { EXAMPLE_WORKLOAD } from "../form/example";
import type { Database } from "./database";
import { composeEmail } from "./email";
import { deleteLead, leadSchema, saveLead } from "./leads";
import { findReport, saveReport, withoutNames } from "./reports";
import { createTestDatabase } from "./test-database";

const SECRETIVE = EXAMPLE_WORKLOAD.map((line) => ({ ...line, label: "Acme Corp triage" }));

let database: Database;
beforeAll(async () => {
  database = await createTestDatabase();
});

describe("shared reports", () => {
  it("come back exactly as they were saved", async () => {
    const saved = await saveReport(database, EXAMPLE_WORKLOAD);
    expect(await findReport(database, saved.id)).toEqual(saved);
  });

  it("never store the names people gave their jobs", async () => {
    const { id } = await saveReport(database, SECRETIVE);
    const [row] = await database.query("select * from reports where id = $1", [id]);
    expect(JSON.stringify(row)).not.toContain("Acme");
  });

  it("number jobs of the same kind, so they can be told apart", () => {
    const labels = withoutNames([...SECRETIVE, SECRETIVE[0]]).map((line) => line.label);
    expect(labels).toEqual(["Chat", "Classification or extraction", "Chat 2"]);
  });

  it("are not found for an unknown or malformed id", async () => {
    expect(await findReport(database, "AAAAAAAAAAAA")).toBeUndefined();
    expect(await findReport(database, "'; drop table reports; --")).toBeUndefined();
  });
});

describe("leads", () => {
  const form = { kind: "call", email: " Ann@Example.com ", company: "Acme", role: "", spendBand: "" };

  it("tidies the address and leaves empty answers out", () => {
    expect(leadSchema.parse(form)).toEqual({
      kind: "call",
      email: "ann@example.com",
      company: "Acme",
      role: null,
      spendBand: null,
    });
    expect(leadSchema.safeParse({ ...form, email: "not an address" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...form, company: "x".repeat(101) }).success).toBe(false);
  });

  it("keeps email and company out of the public report", async () => {
    const { id } = await saveReport(database, EXAMPLE_WORKLOAD);
    await saveLead(database, leadSchema.parse(form), id);
    const shared = JSON.stringify(await findReport(database, id));
    expect(shared).not.toContain("ann@example.com");
    expect(shared).not.toContain("Acme");
  });

  it("deletes everything held for an address, but not the report", async () => {
    const { id } = await saveReport(database, EXAMPLE_WORKLOAD);
    const lead = leadSchema.parse({ ...form, email: "ben@example.com" });
    const token = await saveLead(database, lead, id);
    await saveLead(database, { ...lead, kind: "report" }, id);
    expect(await deleteLead(database, token)).toBe(true);
    expect(await database.query("select 1 from leads where email = $1", [lead.email])).toHaveLength(0);
    expect(await deleteLead(database, token)).toBe(false);
    expect(await findReport(database, id)).toBeDefined();
  });
});

describe("composeEmail", () => {
  it("carries both links and the same figures as the report", async () => {
    const { view } = await saveReport(database, EXAMPLE_WORKLOAD);
    const { subject, text } = composeEmail({ kind: "report", view, reportUrl: "https://x.test/r/1", deleteUrl: "https://x.test/d/2" });
    expect(subject).toBe("Your LLM bill: $2,800 a month could be $212");
    expect(text).toContain("https://x.test/r/1");
    expect(text).toContain("https://x.test/d/2");
  });
});
