/** Dev probe: one extraction call with timing. Usage: node --env-file=.env.local --import tsx --conditions react-server scripts/probe-extract.ts <videoId> <model> [effort|none] [maxTokens] */
import { chatStream } from "@/lib/ai/openrouter";
import { YOUTUBE_URL_PROVIDER } from "@/lib/ai/models";
import { extractPrompt } from "@/lib/ai/prompts/extract";
import { extractedRecipeJsonSchema } from "@/lib/recipe/schema";
import { getYouTubeMeta } from "@/lib/sources/youtube-meta";

const [videoId, model, effort = "none", maxTok = "16000"] = process.argv.slice(2);
const m = await getYouTubeMeta(videoId);
if (!m.ok) throw new Error(m.code);
const meta = m.meta;
const prompt = extractPrompt({ title: meta.title, author: meta.author, description: meta.description, mode: "video" });
const t0 = Date.now();
try {
  const r = await chatStream(
    {
      model,
      provider: { only: [YOUTUBE_URL_PROVIDER], allow_fallbacks: false },
      temperature: 0.2,
      max_tokens: Number(maxTok),
      ...(effort === "none" ? {} : effort === "off" ? { reasoning: { enabled: false } } : { reasoning: { effort: effort as "low" } }),
      response_format: { type: "json_schema", json_schema: { name: "recipe", strict: true, schema: extractedRecipeJsonSchema() } },
      messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "video_url", video_url: { url: `https://www.youtube.com/watch?v=${videoId}` } }] }],
    },
    { timeoutMs: 200_000 },
  );
  console.log(JSON.stringify({ model: r.model, provider: r.provider, effort, dur: meta.durationSec, ttftS: (r.ttftMs ?? 0) / 1000, totalS: r.latencyMs / 1000, in: r.usage.tokensIn, out: r.usage.tokensOut, reasoning: r.reasoningTokens, cost: r.usage.costUsd, chars: r.text.length }));
} catch (e) {
  console.log("FAILED after", (Date.now() - t0) / 1000, "s", (e as Error).message);
}
