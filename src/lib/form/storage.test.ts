import { describe, expect, it } from "vitest";
import { addLine, createLine, EMPTY_DRAFT, MAX_LINES, updateLine } from "./draft";
import { restoreDraft, serialiseDraft } from "./storage";

describe("restoreDraft", () => {
  it("brings back exactly what was typed, half-finished fields included", () => {
    const draft = addLine(updateLine(EMPTY_DRAFT, "line-1", { requestsPerMonth: "40k", inputTokens: "" }));
    expect(restoreDraft(serialiseDraft(draft))).toEqual(draft);
  });

  it("keeps a line whose model has gone, so the rest of the entry is not lost", () => {
    const draft = updateLine(EMPTY_DRAFT, "line-1", { modelId: "retired", inputTokens: "900" });
    expect(restoreDraft(serialiseDraft(draft))).toEqual(draft);
  });

  it.each([
    ["nothing saved", null],
    ["an empty string", ""],
    ["broken JSON", '[{"id":'],
    ["another shape", '{"lines":[]}'],
    ["no lines", "[]"],
    ["an older line with fields missing", '[{"id":"line-1","label":"Chat"}]'],
    ["an unknown task type", JSON.stringify([{ ...createLine("line-1"), taskType: "poetry" }])],
    ["numbers where text belongs", JSON.stringify([{ ...createLine("line-1"), inputTokens: 5 }])],
    ["two lines with one id", JSON.stringify([createLine("line-1"), createLine("line-1")])],
    [
      "more lines than the form allows",
      JSON.stringify(Array.from({ length: MAX_LINES + 1 }, (_, index) => createLine(`line-${index}`))),
    ],
  ])("ignores %s", (_, saved) => {
    expect(restoreDraft(saved)).toBeNull();
  });
});
