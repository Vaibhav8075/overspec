import { describe, expect, it } from "vitest";
import { MODELS } from "../catalogue/models";
import { priceSources } from "../report/view";
import { groupModels } from "./model-groups";

describe("groupModels", () => {
  it("keeps every model, under one group per provider", () => {
    const groups = groupModels(MODELS);
    expect(groups.flatMap((group) => group.models)).toHaveLength(MODELS.length);
    expect(groups.map((group) => group.provider)).toEqual(
      priceSources(MODELS).map((source) => source.provider),
    );
  });

  it("marks older models and lists them last", () => {
    const anthropic = groupModels(MODELS).find((group) => group.provider === "Anthropic")!;
    const older = anthropic.models.map((model) => model.name.endsWith("(older)"));
    expect(older).toEqual([...older].sort((a, b) => Number(a) - Number(b)));
    expect(older).toContain(true);
  });
});
