import { getRecipe } from "@/lib/recipe/get";
import { idFromSlug } from "@/lib/recipe/slug";

/** GET /api/recipes/yt-<videoId> -> the cached Recipe, or 404. Accepts "youtube:<id>" too. */
export async function GET(_req: Request, ctx: RouteContext<"/api/recipes/[id]">) {
  const { id: raw } = await ctx.params;
  const decoded = decodeURIComponent(raw);
  const id = decoded.includes(":") ? decoded : idFromSlug(decoded);
  const recipe = id ? await getRecipe(id) : null;
  if (!recipe) {
    return Response.json({ error: { code: "not_found", message: "No recipe for this link yet." } }, { status: 404 });
  }
  return Response.json({ recipe }, { headers: { "Cache-Control": "public, max-age=60, s-maxage=86400" } });
}
