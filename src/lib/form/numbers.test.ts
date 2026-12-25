import { describe, expect, it } from "vitest";
import { formatUsd, parseCount, parsePercent, shareToPercent } from "./numbers";

describe("parseCount", () => {
  it.each([
    ["40000", 40_000],
    [" 40,000 ", 40_000],
    ["40 000", 40_000],
    ["1,00,000", 100_000],
    ["40k", 40_000],
    ["1.1k", 1_100],
    ["2.5M", 2_500_000],
    ["0", 0],
  ])("reads %s", (text, expected) => {
    expect(parseCount(text)).toBe(expected);
  });

  it.each(["", "abc", "-5", "1.5", "1,5", "1.000", "40kk", "1e5"])("refuses %j", (text) => {
    expect(parseCount(text)).toBeNull();
  });
});

describe("percent conversion", () => {
  it("reads percentages as shares", () => {
    expect(parsePercent("35")).toBe(0.35);
    expect(parsePercent("12.5%")).toBe(0.125);
    expect(parsePercent("0")).toBe(0);
    expect(parsePercent("100")).toBe(1);
  });

  it("refuses blank and unreadable text instead of treating it as zero", () => {
    expect(parsePercent("")).toBeNull();
    expect(parsePercent("half")).toBeNull();
    expect(parsePercent("-1")).toBeNull();
  });

  it("gives back every whole percentage unchanged", () => {
    for (let percent = 0; percent <= 100; percent++) {
      expect(shareToPercent(parsePercent(String(percent))!)).toBe(String(percent));
    }
  });
});

describe("formatUsd", () => {
  it("shows cents only on small amounts", () => {
    expect(formatUsd(2000)).toBe("$2,000");
    expect(formatUsd(25)).toBe("$25");
    expect(formatUsd(25.5)).toBe("$25.50");
    expect(formatUsd(0)).toBe("$0");
  });

  it("does not round a tiny cost down to free", () => {
    expect(formatUsd(0.0004)).toBe("under $0.01");
  });
});
