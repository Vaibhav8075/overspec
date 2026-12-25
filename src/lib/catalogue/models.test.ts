import { describe, expect, it } from "vitest";
import { modelSchema } from "../domain/model";
import { MODELS } from "./models";

const current = MODELS.filter((model) => !model.legacy);
const providers = [...new Set(MODELS.map((model) => model.provider))];

describe("MODELS", () => {
  it.each(MODELS.map((model) => [model.id, model] as const))("%s is a valid, sourced entry", (_id, model) => {
    expect(modelSchema.safeParse(model).error).toBeUndefined();
  });

  it("has no duplicate ids", () => {
    expect(new Set(MODELS.map((model) => model.id)).size).toBe(MODELS.length);
  });

  it("covers at least six providers, each with a flagship and a small model", () => {
    expect(providers.length).toBeGreaterThanOrEqual(6);
    for (const provider of providers) {
      const sizes = current.filter((model) => model.provider === provider).map((model) => model.size);
      expect(sizes, provider).toEqual(expect.arrayContaining(["flagship", "small"]));
    }
  });

  it("never charges more for a cache read than for fresh input", () => {
    for (const model of MODELS) {
      if (model.caching) expect(model.caching.readPrice, model.id).toBeLessThan(model.inputPrice);
    }
  });
});
