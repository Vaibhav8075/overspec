import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MODELS } from "./models";

const document = readFileSync("PRICING_SOURCES.md", "utf8");

/** Same rounding as the document: at least two decimals, more only when needed. */
function usd(price: number): string {
  const [whole, decimals = ""] = String(Number(price.toFixed(6))).split(".");
  return `$${whole}.${decimals.padEnd(2, "0")}`;
}

/** The lines under a provider's heading. */
function section(provider: string): string[] {
  const start = document.indexOf(`## ${provider}\n`);
  if (start === -1) return [];
  const end = document.indexOf("\n## ", start + 1);
  return document.slice(start, end === -1 ? undefined : end).split("\n");
}

describe("PRICING_SOURCES.md", () => {
  it.each(MODELS.map((model) => [model.id, model] as const))("lists every price of %s", (_id, model) => {
    const lines = section(model.provider);
    expect(lines).toContain(
      `- ${model.name}: input ${usd(model.inputPrice)} / output ${usd(model.outputPrice)} per 1M tokens -- ${model.source} -- checked ${model.checkedOn}`,
    );
    if (model.caching) {
      expect(lines).toContain(
        `- Prompt caching (${model.name}): write ${usd(model.caching.writePrice)} / read ${usd(model.caching.readPrice)} per 1M tokens -- ${model.caching.source} -- checked ${model.checkedOn}`,
      );
    }
    if (model.longPrompt) {
      const { aboveTokens, inputMultiplier, outputMultiplier } = model.longPrompt;
      const label = `${model.name}, over ${aboveTokens.toLocaleString("en-US")} input tokens`;
      expect(lines).toContain(
        `- Long prompts (${label}): input ${usd(model.inputPrice * inputMultiplier)} / output ${usd(model.outputPrice * outputMultiplier)} per 1M tokens -- ${model.source} -- checked ${model.checkedOn}`,
      );
      if (model.caching) {
        expect(lines).toContain(
          `- Long prompts, caching (${label}): write ${usd(model.caching.writePrice * inputMultiplier)} / read ${usd(model.caching.readPrice * inputMultiplier)} per 1M tokens -- ${model.source} -- checked ${model.checkedOn}`,
        );
      }
    }
    if (model.deferred) {
      const kind = model.deferred.kind === "batch" ? "Batch" : "Off-peak";
      const { multiplier } = model.deferred;
      expect(lines).toContain(
        `- ${kind} (${model.name}): input ${usd(model.inputPrice * multiplier)} / output ${usd(model.outputPrice * multiplier)} per 1M tokens -- ${model.deferred.source} -- checked ${model.checkedOn}`,
      );
    }
  });
});
