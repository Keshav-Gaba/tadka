import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chat, OpenRouterError } from "@/lib/ai/openrouter";
import { MODELS, YOUTUBE_URL_PROVIDER } from "@/lib/ai/models";
import { EXTRACT_PROMPT_VERSION, extractPrompt } from "@/lib/ai/prompts/extract";
import { ExtractedRecipe, extractedRecipeJsonSchema, timestampToSec } from "@/lib/recipe/schema";
import { parseVideoUrl } from "@/lib/sources/parse-url";

/**
 * Spike 1 (Phase 0): YouTube URL -> Gemini (AI Studio) via OpenRouter -> Recipe JSON.
 * LOCAL ONLY: returns 404 on Vercel so a public URL can never spend credit.
 * POST { url, model? } -> summary; raw response saved to fixtures/spike1/.
 */

export const maxDuration = 300;

export async function POST(req: Request) {
  if (process.env.VERCEL) return new Response("Not found", { status: 404 });

  const { url, model = MODELS.extract } = (await req.json()) as { url: string; model?: string };
  const parsed = parseVideoUrl(url);
  if (!parsed.ok || parsed.platform !== "youtube") {
    return Response.json({ error: "YouTube links only" }, { status: 400 });
  }

  // Free metadata (no API key needed): oEmbed gives title and channel.
  const oembed = await fetch(
    `https://www.youtube.com/oembed?url=${encodeURIComponent(parsed.canonicalUrl)}&format=json`,
  )
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);

  const started = new Date().toISOString();
  try {
    const result = await chat({
      model,
      provider: { only: [YOUTUBE_URL_PROVIDER], allow_fallbacks: false },
      temperature: 0.2,
      response_format: {
        type: "json_schema",
        json_schema: { name: "recipe", strict: true, schema: extractedRecipeJsonSchema() },
      },
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: extractPrompt({ title: oembed?.title, author: oembed?.author_name }) },
            { type: "video_url", video_url: { url: parsed.canonicalUrl } },
          ],
        },
      ],
    });

    let json: unknown = null;
    let parseError: string | null = null;
    try {
      json = JSON.parse(result.text);
    } catch (e) {
      parseError = (e as Error).message;
    }
    const validation = json ? ExtractedRecipe.safeParse(json) : null;

    const fixture = {
      spike: 1,
      promptVersion: EXTRACT_PROMPT_VERSION,
      started,
      request: { url: parsed.canonicalUrl, videoId: parsed.videoId, model },
      oembed,
      result: {
        model: result.model,
        provider: result.provider,
        usage: result.usage,
        latencyMs: result.latencyMs,
      },
      valid: validation?.success ?? false,
      validationIssues: validation && !validation.success ? validation.error.issues.slice(0, 20) : null,
      parseError,
      recipe: json,
    };
    const dir = path.join(process.cwd(), "fixtures", "spike1");
    await mkdir(dir, { recursive: true });
    const file = path.join(dir, `${parsed.videoId}--${model.replace(/[/:]/g, "_")}--${EXTRACT_PROMPT_VERSION}.json`);
    await writeFile(file, JSON.stringify(fixture, null, 2));

    const r = validation?.success ? validation.data : null;
    return Response.json({
      file: path.relative(process.cwd(), file),
      model: result.model,
      provider: result.provider,
      tokensIn: result.usage.tokensIn,
      tokensOut: result.usage.tokensOut,
      costUsd: result.usage.costUsd,
      latencyMs: result.latencyMs,
      valid: fixture.valid,
      issues: fixture.validationIssues?.length ?? 0,
      summary: r && {
        title: r.title,
        isRecipe: r.isRecipe,
        ingredients: r.ingredients.length,
        steps: r.steps.length,
        estimatedOrVague: r.ingredients.filter((i) => ["estimated", "vague"].includes(i.provenance)).length,
        clipsSec: r.steps.map((s) => s.clip && `${timestampToSec(s.clip.start)}-${timestampToSec(s.clip.end)}`).join(", "),
      },
    });
  } catch (err) {
    const e = err as OpenRouterError;
    return Response.json({ error: e.message, status: e.status, body: e.body }, { status: 502 });
  }
}
