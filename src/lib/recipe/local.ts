import { Recipe } from "./types";

/**
 * D-21: the server keeps recipes in per-instance memory, so the finished recipe travels in the stream's
 * done event and is kept in this tab's sessionStorage. Pages read it when the server has no copy.
 */
const key = (id: string) => `tadka:recipe:${id}`;

export function saveLocalRecipe(id: string, recipe: unknown): boolean {
  const r = Recipe.safeParse(recipe);
  if (!r.success) return false;
  try {
    sessionStorage.setItem(key(id), JSON.stringify(r.data));
    return true;
  } catch {
    return false; // private mode or quota: the server copy still works when the same instance answers
  }
}

export function loadLocalRecipe(id: string): Recipe | null {
  try {
    const raw = sessionStorage.getItem(key(id));
    if (!raw) return null;
    const r = Recipe.safeParse(JSON.parse(raw));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}
