import { describe, expect, it } from "vitest";
import { MODELS } from "../catalogue/models";
import { addLine, EMPTY_DRAFT, lineToDraft, updateLine, type Draft } from "./draft";
import { EXAMPLE_WORKLOAD } from "./example";
import { draftToWorkload, MODEL_GONE } from "./validate";

const known = new Set(["model-a"]);
const filled: Draft = updateLine(EMPTY_DRAFT, "line-1", {
  label: "  Tagging ",
  modelId: "model-a",
  taskType: "classification",
  requestsPerMonth: "200k",
  inputTokens: "1,000",
  outputTokens: "50",
  repeatedPrefixPercent: "40",
  batchablePercent: "100",
});

function errorsOf(draft: Draft) {
  const result = draftToWorkload(draft, known);
  return result.ok ? [] : result.errors;
}

describe("draftToWorkload", () => {
  it("turns text into numbers and percentages into shares", () => {
    expect(draftToWorkload(filled, known)).toEqual({
      ok: true,
      workload: [
        {
          id: "line-1",
          label: "Tagging",
          modelId: "model-a",
          taskType: "classification",
          requestsPerMonth: 200_000,
          inputTokens: 1_000,
          outputTokens: 50,
          quality: "good-enough",
          repeatedPrefixShare: 0.4,
          batchableShare: 1,
        },
      ],
    });
  });

  it("names a line after its position when the name is blank", () => {
    const result = draftToWorkload(updateLine(filled, "line-1", { label: " " }), known);
    expect(result.ok && result.workload[0].label).toBe("Job 1");
  });

  it("reports each empty field once, in the order shown on screen", () => {
    expect(errorsOf(EMPTY_DRAFT).map((error) => error.field)).toEqual([
      "modelId",
      "taskType",
      "requestsPerMonth",
      "inputTokens",
      "outputTokens",
    ]);
  });

  it("points at the right line when only a later one is wrong", () => {
    const errors = errorsOf(addLine(filled));
    expect(new Set(errors.map((error) => error.lineId))).toEqual(new Set(["line-2"]));
  });

  it("tells a missing, an unreadable and an out-of-range number apart", () => {
    const message = (requestsPerMonth: string) =>
      errorsOf(updateLine(filled, "line-1", { requestsPerMonth }))[0].message;
    expect(message("")).toMatch(/how many requests/);
    expect(message("loads")).toMatch(/whole number/);
    expect(message("0")).toMatch(/from 1 to 10 billion/);
    expect(message("99b")).toMatch(/from 1 to 10 billion/);
  });

  it("refuses shares above 100% and blank shares", () => {
    for (const repeatedPrefixPercent of ["101", ""]) {
      expect(errorsOf(updateLine(filled, "line-1", { repeatedPrefixPercent }))).toEqual([
        expect.objectContaining({ field: "repeatedPrefixPercent" }),
      ]);
    }
  });

  it("asks for another model when the saved one no longer exists", () => {
    expect(errorsOf(updateLine(filled, "line-1", { modelId: "retired" }))).toEqual([
      { lineId: "line-1", field: "modelId", message: MODEL_GONE },
    ]);
  });
});

describe("the example workload", () => {
  it("survives the trip through the form and uses models we have prices for", () => {
    const ids = new Set(MODELS.map((model) => model.id));
    expect(draftToWorkload(EXAMPLE_WORKLOAD.map(lineToDraft), ids)).toEqual({
      ok: true,
      workload: EXAMPLE_WORKLOAD,
    });
  });
});
