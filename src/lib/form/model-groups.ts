import type { Model } from "../domain/model";

/** The little the model picker needs. Prices and sources stay on the server. */
export interface ModelGroup {
  provider: string;
  models: { id: string; name: string }[];
}

/** Groups models by provider in catalogue order, with older models marked and last. */
export function groupModels(models: readonly Model[]): ModelGroup[] {
  const groups = new Map<string, ModelGroup>();
  const newestFirst = [...models].sort((a, b) => Number(a.legacy ?? false) - Number(b.legacy ?? false));
  for (const { id, name, provider, legacy } of newestFirst) {
    const group = groups.get(provider) ?? { provider, models: [] };
    group.models.push({ id, name: legacy ? `${name} (older)` : name });
    groups.set(provider, group);
  }
  return [...groups.values()];
}
