import { describe, expect, it } from "vitest";
import {
  addLine,
  createLine,
  duplicateLine,
  EMPTY_DRAFT,
  isUntouched,
  MAX_LINES,
  removeLine,
  tidyDraft,
  updateLine,
} from "./draft";

const twoLines = addLine(EMPTY_DRAFT);

describe("editing the list of lines", () => {
  it("gives a new line an id that is not in use, even after a removal", () => {
    const three = addLine(twoLines);
    const next = addLine(removeLine(three, "line-2"));
    expect(next.map((line) => line.id)).toEqual(["line-1", "line-3", "line-4"]);
  });

  it("puts a copy after the original with its own id and name", () => {
    const named = updateLine(twoLines, "line-1", { label: "Chat", inputTokens: "900" });
    const copied = duplicateLine(named, "line-1");
    expect(copied.map((line) => line.id)).toEqual(["line-1", "line-3", "line-2"]);
    expect(copied[1]).toMatchObject({ label: "Chat copy", inputTokens: "900" });
  });

  it("keeps at least one line and at most the limit", () => {
    expect(removeLine(EMPTY_DRAFT, "line-1")).toBe(EMPTY_DRAFT);
    const full = Array.from({ length: MAX_LINES }, (_, index) => createLine(`line-${index + 1}`));
    expect(addLine(full)).toBe(full);
    expect(duplicateLine(full, "line-1")).toBe(full);
  });

  it("knows when nothing has been entered", () => {
    expect(isUntouched([createLine("line-1")])).toBe(true);
    expect(isUntouched(twoLines)).toBe(false);
  });
});

describe("tidyDraft", () => {
  it("rewrites shorthand and leaves unreadable or empty text alone", () => {
    const draft = updateLine(EMPTY_DRAFT, "line-1", {
      requestsPerMonth: "40k",
      inputTokens: "lots",
      outputTokens: "",
      batchablePercent: "50%",
    });
    expect(tidyDraft(draft)[0]).toMatchObject({
      requestsPerMonth: "40,000",
      inputTokens: "lots",
      outputTokens: "",
      batchablePercent: "50",
    });
  });

  it("returns the same draft when there is nothing to tidy", () => {
    expect(tidyDraft(EMPTY_DRAFT)).toBe(EMPTY_DRAFT);
  });
});
