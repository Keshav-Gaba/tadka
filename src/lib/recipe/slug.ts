/** URL slug for a recipe ID: "youtube:abc" <-> "yt-abc", "instagram:XYZ" <-> "ig-XYZ". */
export function recipeSlug(id: string): string {
  const i = id.indexOf(":");
  const platform = id.slice(0, i);
  const videoId = id.slice(i + 1);
  return `${platform === "instagram" ? "ig" : "yt"}-${videoId}`;
}

export function idFromSlug(slug: string): string | null {
  const m = /^(yt|ig)-([A-Za-z0-9_-]{5,64})$/.exec(decodeURIComponent(slug));
  if (!m) return null;
  return `${m[1] === "ig" ? "instagram" : "youtube"}:${m[2]}`;
}
