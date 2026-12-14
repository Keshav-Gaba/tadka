/**
 * URL slug for a recipe ID: "youtube:abc" <-> "yt-abc", "instagram:XYZ" <-> "ig-XYZ".
 * A picked dish from a multi-recipe video adds a suffix: "youtube:abc.paneer-lababdar" <-> "yt-abc.paneer-lababdar".
 * Video IDs never contain ".", so it is a safe separator.
 */
export function recipeSlug(id: string): string {
  const i = id.indexOf(":");
  const platform = id.slice(0, i);
  const rest = id.slice(i + 1);
  return `${platform === "instagram" ? "ig" : "yt"}-${rest}`;
}

export function idFromSlug(slug: string): string | null {
  let s: string;
  try {
    s = decodeURIComponent(slug);
  } catch {
    return null;
  }
  const m = /^(yt|ig)-([A-Za-z0-9_-]{5,64})(\.[a-z0-9]+(?:-[a-z0-9]+)*)?$/.exec(s);
  if (!m) return null;
  return `${m[1] === "ig" ? "instagram" : "youtube"}:${m[2]}${m[3] ?? ""}`;
}

/** "Paneer Lababdar" -> "paneer-lababdar" (ASCII, max 40 chars); null if nothing usable is left. */
export function dishSlug(name: string): string | null {
  const s = name
    .normalize("NFKD")
    .replace(/[^\x00-\x7F]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
  return s || null;
}

/** Split a recipe ID into its video part and optional dish slug. */
export function splitRecipeId(id: string): { base: string; dish: string | null } {
  const i = id.indexOf(".");
  return i < 0 ? { base: id, dish: null } : { base: id.slice(0, i), dish: id.slice(i + 1) };
}

export function videoUrlForId(id: string): string | null {
  const { base } = splitRecipeId(id);
  return base.startsWith("youtube:") ? `https://www.youtube.com/watch?v=${base.slice(8)}` : null;
}
