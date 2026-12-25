import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { QUALITY_TIERS } from "../domain/tier";
import { TASK_TYPES } from "../domain/workload";
import { MODELS } from "./models";
import { MODEL_TIERS } from "./tiers";

const document = readFileSync("MODEL_TIERS.md", "utf8");
const byId = new Map(MODELS.map((model) => [model.id, model]));
const placements = Object.entries(MODEL_TIERS).flatMap(([id, tasks]) =>
  TASK_TYPES.flatMap((task) => {
    const placement = tasks[task];
    return placement ? [{ id, task, ...placement }] : [];
  }),
);

/** The cut-offs written down in MODEL_TIERS.md: lowest score for frontier, strong and basic. */
const BANDS = {
  code: { metric: /FrontierCode-AA 2\.0: ([\d.]+)%/, from: [36, 20, 10] },
  agentic: { metric: /Terminal-Bench 4\.1: ([\d.]+)%/, from: [50, 39, 15] },
  summarisation: { metric: /GDP\.pdf v1\.1: ([\d.]+)%/, from: [38, 34, 22] },
  rag: { metric: /GDP\.pdf v1\.1: ([\d.]+)%/, from: [38, 34, 22] },
  classification: { metric: /Intelligence Index v5\.1: ([\d.]+)/, from: [45, 30, 15] },
};

describe("MODEL_TIERS", () => {
  it("only places models that are in the catalogue and still sold as current", () => {
    for (const id of Object.keys(MODEL_TIERS)) {
      expect(byId.has(id), id).toBe(true);
      expect(byId.get(id)?.legacy, id).toBeFalsy();
    }
  });

  it("has at least one model in every tier for every task", () => {
    for (const task of TASK_TYPES) {
      const tiers = new Set(placements.filter((placement) => placement.task === task).map(({ tier }) => tier));
      expect([...tiers].sort(), task).toEqual([...QUALITY_TIERS].sort());
    }
  });

  it.each(["code", "agentic", "summarisation", "rag", "classification"] as const)(
    "follows the published cut-offs and the effort rule for %s",
    (task) => {
      const scored = placements.filter((placement) => placement.task === task && BANDS[task].metric.test(placement.evidence));
      expect(scored.length).toBeGreaterThan(8);
      for (const { id, tier, evidence } of scored) {
        const score = Number(BANDS[task].metric.exec(evidence)?.[1]);
        const band = BANDS[task].from.findIndex((minimum) => score >= minimum);
        expect(band, `${id} is below the basic line`).toBeGreaterThanOrEqual(0);
        const factual = task !== "rag" || Number(/Omniscience: ([\d.]+)/.exec(evidence)?.[1] ?? 0) >= 30;
        const beforeEffort = band === 0 && !factual ? 1 : band;
        const highEffortOnly = /at (high|xhigh|max) effort/.test(evidence);
        const expected = Math.min(beforeEffort + (highEffortOnly ? 1 : 0), QUALITY_TIERS.length - 1);
        expect(tier, `${id}: ${evidence}`).toBe(QUALITY_TIERS[expected]);
      }
    },
  );

  it("follows the rank cut-offs and the effort rule for chat", () => {
    const ranked = placements.filter((placement) => placement.task === "chat");
    expect(ranked.length).toBeGreaterThan(8);
    for (const { id, tier, evidence } of ranked) {
      const rank = Number(/Text Arena: rank (\d+)/.exec(evidence)?.[1]);
      const band = [20, 84, 148].findIndex((last) => rank <= last);
      expect(band, `${id} has no usable rank`).toBeGreaterThanOrEqual(0);
      const general = MODEL_TIERS[id].classification?.evidence ?? "";
      const waived = Number(/v5\.1: ([\d.]+) at medium effort/.exec(general)?.[1] ?? 0) >= 45;
      const drops = !/at medium effort/.test(evidence) && !waived;
      const expected = Math.min(band + (drops ? 1 : 0), QUALITY_TIERS.length - 1);
      expect(tier, `${id}: ${evidence}`).toBe(QUALITY_TIERS[expected]);
    }
  });

  it("documents every placement, with its source, in MODEL_TIERS.md", () => {
    for (const { id, task, evidence, source } of placements) {
      const name = byId.get(id)?.name;
      const row = document.split("\n").find((line) => line.includes(`| ${name} |`) && line.includes(evidence));
      expect(row, `${name} / ${task}: ${evidence}`).toBeDefined();
      expect(row, `${name} / ${task}`).toContain(source);
    }
  });
});
