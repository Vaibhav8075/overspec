import { afterEach, describe, expect, it, vi } from "vitest";
import { describeFailure, modelFor, readerFor, worstCaseCost } from "./ask-model";

const reply = {
  status: "completed",
  steps: [
    { type: "thought", content: [{ type: "text", text: "thinking" }] },
    { type: "model_output", content: [{ type: "text", text: '{"jobs":' }, { type: "text", text: "[]}" }] },
  ],
  usage: { total_input_tokens: 2_000, total_output_tokens: 300, total_thought_tokens: 100 },
};
function googleAnswers(body: unknown, status = 200) {
  const call = vi.fn<typeof fetch>(async () => Response.json(body, { status }));
  vi.stubGlobal("fetch", call);
  return call;
}
const askGoogle = () => modelFor({ GEMINI_API_KEY: "google-key" })!("hello");

afterEach(() => vi.unstubAllGlobals());

describe("which model reads a description", () => {
  it("prefers an Anthropic key, then a Google one, and is off with neither", () => {
    expect(readerFor({ ANTHROPIC_API_KEY: "a", GEMINI_API_KEY: "g" })).toBe("Anthropic");
    expect(readerFor({ GEMINI_API_KEY: "g" })).toBe("Google");
    expect(readerFor({ ANTHROPIC_API_KEY: "", GEMINI_API_KEY: "" })).toBeUndefined();
    expect(modelFor({})).toBeUndefined();
  });
});

describe("asking Gemini", () => {
  it("returns only the answer and charges for thinking too", async () => {
    const call = googleAnswers(reply);
    expect(await askGoogle()).toEqual({ text: '{"jobs":[]}', costMicroUsd: 2_000 * 0.3 + 400 * 2.5 });
    const [url, request] = call.mock.calls[0]!;
    expect(String(url)).not.toContain("google-key");
    expect(JSON.parse(String(request?.body))).toMatchObject({ store: false, response_format: { mime_type: "application/json" } });
  });

  it("does not use a reply that was cut off", async () => {
    googleAnswers({ ...reply, status: "incomplete" });
    expect(await askGoogle()).toMatchObject({ text: "" });
  });

  it("reports the status of a refused call and nothing from the reply", async () => {
    googleAnswers({ error: { message: "secret text" } }, 429);
    const error = await askGoogle().catch((reason: unknown) => reason);
    expect(describeFailure(error)).toBe("Google answered 429");
  });

  it("sets aside at least what a full-length reply costs", () => {
    expect(worstCaseCost("hello")).toBeGreaterThan(4_000 * 2.5);
  });
});
