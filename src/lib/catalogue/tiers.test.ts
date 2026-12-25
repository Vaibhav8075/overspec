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

  it("caps models measured only above medium effort at strong, outside chat", () => {
    for (const { id, task, tier, evidence } of placements) {
      if (task === "chat" || !/at (high|xhigh|max) effort/.test(evidence)) continue;
      expect(tier, `${id} / ${task}`).not.toBe("frontier");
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
