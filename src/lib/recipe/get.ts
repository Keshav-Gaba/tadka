import "server-only";
import { cachedRecipe } from "@/lib/pipeline/run";
import { SAMPLE_BY_ID } from "./samples";
import type { Recipe } from "./types";

/** A recipe by ID: bundled samples first, then the cache. Refusals and misses return null. */
export async function getRecipe(id: string): Promise<Recipe | null> {
  const sample = SAMPLE_BY_ID.get(id);
  if (sample) return sample;
  const r = await cachedRecipe(id);
  return r && !("refused" in r) ? r : null;
}
