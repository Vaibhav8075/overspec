import { describe, expect, it } from "vitest";
import { MODELS } from "../catalogue/models";
import { callsPerMonth, numbersIn, readIntake } from "./read";
import { MAX_JOBS } from "./schema";

const TEXT = "Support bot on GPT-4o, 40k requests a month, 2,000 tokens in and 300 out. Long system prompt.";

function job(change: Record<string, unknown> = {}) {
  return {
    name: "Support chat",
    model: { value: "gpt-4o", stated: true },
    kindOfWork: { value: "chat", stated: true },
    volume: { amount: 40_000, per: "month", callsEach: 1, stated: true, quote: "40k requests a month" },
    inputTokens: { value: 2_000, stated: true },
    outputTokens: { value: 300, stated: true },
    quality: { value: "good-enough", stated: false },
    repeatedInput: { value: 60, stated: false, quote: "Long system prompt" },
    canWaitPercent: { value: 0, stated: false },
    ...change,
  };
}

function read(jobs: unknown[], text = TEXT) {
  const reading = readIntake(JSON.stringify({ jobs }), text, MODELS);
  if (!reading.ok) throw new Error(`Expected lines, got ${reading.reason}`);
  return reading.lines;
}

describe("readIntake refuses what it cannot trust", () => {
  it.each([
    ["an empty reply", ""],
    ["text that is not JSON", "Sure! Here are your jobs:"],
    ["JSON that was cut off", JSON.stringify({ jobs: [job()] }).slice(0, -20)],
    ["a missing field", JSON.stringify({ jobs: [job({ inputTokens: undefined })] })],
    ["a model that is not in our list", JSON.stringify({ jobs: [job({ model: { value: "gpt-99", stated: true } })] })],
    ["a number sent as text", JSON.stringify({ jobs: [job({ outputTokens: { value: "300", stated: true } })] })],
  ])("%s", (_, reply) => {
    expect(readIntake(reply, TEXT, MODELS)).toEqual({ ok: false, reason: "invalid" });
  });

  it("says so when the text describes no use of an LLM", () => {
    expect(readIntake('{"jobs":[]}', "My rent went up.", MODELS)).toEqual({ ok: false, reason: "nothing-found" });
  });
});

describe("readIntake", () => {
  it("fills the form and marks only what the person did not say", () => {
    const [line] = read([job()]);
    expect(line).toMatchObject({ label: "Support chat", modelId: "gpt-4o", requestsPerMonth: "40,000", repeatedPrefixPercent: "60" });
    expect(line.guessed).toEqual(["quality", "repeatedPrefixPercent", "batchablePercent"]);
  });

  it("does not believe 'stated' for a number or model that is not in the text", () => {
    const [line] = read([
      job({ volume: { amount: 999_999, per: "month", callsEach: 1, stated: true, quote: "" }, model: { value: "gpt-6-luna", stated: true } }),
    ]);
    expect(line.guessed).toEqual(expect.arrayContaining(["requestsPerMonth", "modelId"]));
  });

  it("marks a monthly figure we worked out, even when the same number is elsewhere in the text", () => {
    const volume = { amount: 40_000, per: "month", callsEach: 5, stated: true, quote: "40k chats a month" };
    const [line] = read([job({ volume })], "40k chats a month and a job that tags 200k tickets");
    expect(line.requestsPerMonth).toBe("200,000");
    expect(line.guessed).toContain("requestsPerMonth");
  });

  it("drops a repeated share that nothing in the text supports, so no caching saving is invented", () => {
    const [line] = read([job({ repeatedInput: { value: 60, stated: true, quote: "shared instructions" } })]);
    expect(line.repeatedPrefixPercent).toBe("0");
  });

  it("leaves impossible or missing numbers blank instead of guessing", () => {
    const [line] = read([
      job({ volume: { amount: -5, per: "month", callsEach: 1, stated: false, quote: "" }, inputTokens: { value: 1e12, stated: false }, outputTokens: { value: null, stated: false } }),
    ]);
    expect([line.requestsPerMonth, line.inputTokens, line.outputTokens]).toEqual(["", "", ""]);
    expect(line.guessed).not.toContain("requestsPerMonth");
  });

  it("keeps percentages between 0 and 100 and the number of jobs within the limit", () => {
    const lines = read(Array.from({ length: 12 }, () => job({ canWaitPercent: { value: 250, stated: false } })));
    expect(lines).toHaveLength(MAX_JOBS);
    expect(lines[0].batchablePercent).toBe("100");
    expect(new Set(lines.map((line) => line.id)).size).toBe(MAX_JOBS);
  });

  it("recognises a model without its brand name", () => {
    const [line] = read([job({ model: { value: "claude-sonnet-5-6", stated: true } })], "Chat on Sonnet 5.6");
    expect(line.guessed).not.toContain("modelId");
  });
});

describe("callsPerMonth", () => {
  const volume = { amount: 200_000, per: "day", callsEach: 1, stated: true, quote: "" } as const;

  it("takes the smaller reading when only the schedule is named", () => {
    expect(callsPerMonth({ ...volume, quote: "a nightly job that tags 200k tickets" })).toBe(200_000);
  });

  it("multiplies when the person gives a real rate", () => {
    expect(callsPerMonth({ ...volume, quote: "a nightly job, 200k tickets each night" })).toBe(6_000_000);
    expect(callsPerMonth({ ...volume, quote: "roz 2 lakh messages" })).toBe(6_000_000);
    expect(callsPerMonth({ ...volume, amount: 10, per: "hour" })).toBe(7_200);
  });

  it("counts several calls for one conversation, and nothing when no volume was given", () => {
    expect(callsPerMonth({ ...volume, amount: 40_000, per: "month", callsEach: 5 })).toBe(200_000);
    expect(callsPerMonth({ ...volume, amount: null })).toBeNull();
  });
});

describe("numbersIn", () => {
  it("reads the ways people write numbers", () => {
    const found = numbersIn("40k chats, 1.2 million rows, 3 lakh messages, 1,500 calls, 75% and 5 machines");
    expect([...found]).toEqual([40_000, 1_200_000, 300_000, 1_500, 75, 5]);
  });
});
