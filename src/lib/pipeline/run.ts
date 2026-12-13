import "server-only";
import { chat, chatStream, OpenRouterError, type ChatResult } from "@/lib/ai/openrouter";
import { MODELS, YOUTUBE_URL_PROVIDER, extractModelFor } from "@/lib/ai/models";
import { EXTRACT_PROMPT_VERSION, extractPrompt } from "@/lib/ai/prompts/extract";
import { GATE_PROMPT_VERSION, GateResult, gateJsonSchema, gatePrompt } from "@/lib/ai/prompts/gate";
import { checkGuards, dayKey, spendCaps } from "@/lib/limits/caps";
import { postProcess } from "@/lib/recipe/post-process";
import { ExtractedRecipe, extractedRecipeJsonSchema } from "@/lib/recipe/schema";
import { SAMPLE_BY_ID } from "@/lib/recipe/samples";
import { Recipe, Refusal } from "@/lib/recipe/types";
import { parseVideoUrl } from "@/lib/sources/parse-url";
import { getYouTubeMeta } from "@/lib/sources/youtube-meta";
import { kvDel, kvGet, kvIncrFloat, kvSet, kvSetNX, listPush } from "@/lib/store";
import type { PipelineErrorCode, PipelineEvent, StageId } from "./errors";

/**
 * The extraction pipeline, stages 0 to 6 (docs/architecture.md section 3), YouTube path.
 * Emits PipelineEvents as it goes; the route streams them to the browser as NDJSON.
 */

export const recipeKey = (id: string) => `recipe:${id}`;
const MAIN_TIMEOUT_MS = 200_000;

export interface CostLogEntry {
  id: string;
  at: string;
  path: string;
  outcome: "recipe" | "refused_gate" | "refused_model" | "error" | "guard";
  errorCode?: PipelineErrorCode;
  model: string | null;
  promptVersion: string;
  costUsd: number;
  gateCostUsd: number;
  tokensIn: number;
  tokensOut: number;
  latencyMs: number;
  durationSec: number | null;
  attempts: number;
}

type Emit = (e: PipelineEvent) => void;

class Stop extends Error {
  constructor(public code: PipelineErrorCode, public detail?: string) {
    super(code);
  }
}

export async function cachedRecipe(id: string): Promise<Recipe | Refusal | null> {
  const v = await kvGet<unknown>(recipeKey(id));
  if (!v) return null;
  const r = Recipe.safeParse(v);
  if (r.success) return r.data;
  const f = Refusal.safeParse(v);
  return f.success ? f.data : null;
}

export async function runPipeline(rawUrl: string, emit: Emit): Promise<void> {
  const parsed = parseVideoUrl(rawUrl);
  if (!parsed.ok) return emit({ type: "error", code: "invalid_url" });
  if (parsed.platform === "instagram") return emit({ type: "error", code: "instagram_unsupported" });

  const id = `${parsed.platform}:${parsed.videoId}`;

  // Stage 0: cache (and bundled samples). A repeat link costs $0.
  if (SAMPLE_BY_ID.has(id)) return emit({ type: "done", id, cached: true });
  const hit = await cachedRecipe(id);
  if (hit) {
    if ("refused" in hit) return emit({ type: "error", code: "not_recipe" });
    return emit({ type: "done", id, cached: true });
  }

  // Someone else is already making this recipe: wait for their result instead of paying twice.
  const gotLock = await kvSetNX(`lock:${id}`, Date.now(), 280);
  if (!gotLock) return waitForOther(id, emit);

  const t0 = Date.now();
  const log: CostLogEntry = {
    id,
    at: new Date().toISOString(),
    path: "youtube_video",
    outcome: "error",
    model: null,
    promptVersion: EXTRACT_PROMPT_VERSION,
    costUsd: 0,
    gateCostUsd: 0,
    tokensIn: 0,
    tokensOut: 0,
    latencyMs: 0,
    durationSec: null,
    attempts: 0,
  };
  const addCost = (r: ChatResult) => {
    log.costUsd += r.usage.costUsd;
    log.tokensIn += r.usage.tokensIn;
    log.tokensOut += r.usage.tokensOut;
  };

  try {
    // Stage 1: free metadata.
    emit({ type: "stage", stage: "find" });
    const m = await getYouTubeMeta(parsed.videoId);
    if (!m.ok) throw new Stop(m.code === "unavailable" ? "unavailable" : "model_failed", m.code);
    const meta = m.meta;
    log.durationSec = meta.durationSec;
    emit({ type: "meta", title: meta.title, author: meta.author, thumbnailUrl: meta.thumbnailUrl, durationSec: meta.durationSec });
    if (meta.isLive) throw new Stop("live");

    // Stage 2: guards, before any AI spend.
    const [spentToday, spentTotal] = await Promise.all([
      kvGet<number>(`spend:day:${dayKey()}`),
      kvGet<number>("spend:total"),
    ]);
    const guard = checkGuards({
      durationSec: meta.durationSec,
      model: extractModelFor(meta.durationSec),
      spentTodayUsd: Number(spentToday ?? 0),
      spentTotalUsd: Number(spentTotal ?? 0),
      caps: spendCaps(),
    });
    if (!guard.ok) {
      log.outcome = "guard";
      throw new Stop(guard.code === "too_long" ? "too_long" : "budget", guard.code);
    }

    // Stage 3: text gate. A clear "no" refuses before the video call. Gate errors never block.
    emit({ type: "stage", stage: "read" });
    try {
      const g = await chat(
        {
          model: MODELS.text,
          temperature: 0,
          max_tokens: 200,
          response_format: { type: "json_schema", json_schema: { name: "gate", strict: true, schema: gateJsonSchema() } },
          messages: [{ role: "user", content: gatePrompt({ title: meta.title, author: meta.author, text: meta.description }) }],
        },
        { timeoutMs: 20_000 },
      );
      addCost(g);
      log.gateCostUsd = g.usage.costUsd;
      const gate = GateResult.safeParse(JSON.parse(g.text));
      if (gate.success && gate.data.looksLikeRecipe === "no") {
        log.outcome = "refused_gate";
        await cacheRefusal(id, "not_food", meta.title, log.costUsd);
        throw new Stop("not_recipe", `gate ${GATE_PROMPT_VERSION}: ${gate.data.reason}`);
      }
    } catch (e) {
      if (e instanceof Stop) throw e;
      console.warn("[pipeline] gate failed, continuing", (e as Error).message);
    }

    // Stage 4: main extraction, streamed so the UI shows real progress.
    emit({ type: "stage", stage: "watch" });
    const prompt = extractPrompt({ title: meta.title, author: meta.author, description: meta.description, mode: "video" });
    const { result, recipe } = await extractWithRetries(prompt, parsed.canonicalUrl, meta.durationSec, emit, log, addCost);

    // Stage 5: post-processing in code.
    emit({ type: "stage", stage: "check" });
    const pp = postProcess(
      recipe,
      {
        platform: "youtube",
        videoId: parsed.videoId,
        url: parsed.canonicalUrl,
        title: meta.title,
        author: meta.author,
        authorUrl: meta.authorUrl,
        durationSec: meta.durationSec,
        thumbnailUrl: meta.thumbnailUrl,
        vertical: meta.vertical,
        hasVideo: meta.embeddable !== false,
      },
      {
        model: result.model,
        promptVersion: EXTRACT_PROMPT_VERSION,
        costUsd: log.costUsd,
        tokensIn: log.tokensIn,
        tokensOut: log.tokensOut,
        latencyMs: Date.now() - t0,
        pipelinePath: "youtube_video",
      },
    );
    await saveLocalFixture(parsed.videoId, result.model, { meta, raw: recipe, processed: pp });
    if (!pp.ok) {
      log.outcome = "refused_model";
      await kvSet(recipeKey(id), pp.refusal);
      throw new Stop("not_recipe", `model: ${pp.refusal.reason}`);
    }

    // Stage 6: cache forever and log.
    await kvSet(recipeKey(id), Recipe.parse(pp.recipe));
    log.outcome = "recipe";
    emit({ type: "done", id, cached: false });
  } catch (e) {
    const code: PipelineErrorCode = e instanceof Stop ? e.code : "model_failed";
    if (!(e instanceof Stop)) console.error("[pipeline] failed", id, (e as Error).message);
    log.errorCode = code;
    emit({ type: "error", code, detail: e instanceof Stop ? e.detail : undefined });
  } finally {
    log.latencyMs = Date.now() - t0;
    if (log.costUsd > 0) {
      await Promise.all([
        kvIncrFloat("spend:total", log.costUsd),
        kvIncrFloat(`spend:day:${dayKey()}`, log.costUsd, { exSec: 3 * 86400 }),
      ]);
    }
    await listPush("costlog", log);
    console.log("[cost]", JSON.stringify(log)); // Vercel runtime logs are the cost record
    await kvDel(`lock:${id}`);
  }
}

async function cacheRefusal(id: string, reason: Refusal["reason"], title: string | null, costUsd: number) {
  const refusal: Refusal = { id, refused: true, reason, title, createdAt: new Date().toISOString(), costUsd };
  await kvSet(recipeKey(id), refusal);
}

/**
 * Model call with the retry policy from architecture.md section 9:
 * retry once on 429/5xx/timeout or invalid JSON, then the fallback model, then an honest error.
 */
async function extractWithRetries(
  prompt: string,
  videoUrl: string,
  durationSec: number | null,
  emit: Emit,
  log: CostLogEntry,
  addCost: (r: ChatResult) => void,
): Promise<{ result: ChatResult; recipe: ExtractedRecipe }> {
  const primary = extractModelFor(durationSec);
  const plan = [primary, primary, ...MODELS.extractFallbacks.filter((m) => m !== primary)];
  let lastError = "";
  let repairNote = "";
  for (const model of plan) {
    log.attempts++;
    log.model = model;
    const sent = new Set<StageId>();
    const onDelta = (t: string) => {
      if (!sent.has("ingredients") && t.includes('"ingredients"')) {
        sent.add("ingredients");
        emit({ type: "stage", stage: "ingredients" });
      }
      if (!sent.has("steps") && t.includes('"steps"')) {
        sent.add("steps");
        emit({ type: "stage", stage: "steps" });
      }
    };
    try {
      const result = await chatStream(
        {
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
                { type: "text", text: prompt + repairNote },
                { type: "video_url", video_url: { url: videoUrl } },
              ],
            },
          ],
        },
        { timeoutMs: MAIN_TIMEOUT_MS, onDelta },
      );
      addCost(result);
      let json: unknown;
      try {
        json = JSON.parse(result.text);
      } catch (err) {
        lastError = `invalid JSON: ${(err as Error).message}`;
        repairNote = `\n\nYour previous answer was not valid JSON (${lastError}). Return valid JSON only.`;
        continue;
      }
      const v = ExtractedRecipe.safeParse(json);
      if (!v.success) {
        lastError = v.error.issues
          .slice(0, 5)
          .map((i) => `${i.path.join(".")}: ${i.message}`)
          .join("; ");
        repairNote = `\n\nYour previous answer failed validation (${lastError}). Fix these fields.`;
        continue;
      }
      return { result, recipe: v.data };
    } catch (err) {
      const e = err as OpenRouterError;
      lastError = `${e.status ?? ""} ${e.message}`;
      const retryable = !e.status || e.status === 408 || e.status === 429 || e.status >= 500 || e.name === "TimeoutError";
      if (!retryable) break;
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  throw new Error(`extraction failed after ${log.attempts} attempts: ${lastError}`);
}

/** Another request holds the lock for this video: poll the cache until it lands. */
async function waitForOther(id: string, emit: Emit) {
  emit({ type: "stage", stage: "watch" });
  const until = Date.now() + 240_000;
  while (Date.now() < until) {
    await new Promise((r) => setTimeout(r, 2000));
    const v = await cachedRecipe(id);
    if (v) {
      if ("refused" in v) return emit({ type: "error", code: "not_recipe" });
      return emit({ type: "done", id, cached: false });
    }
    if (!(await kvGet(`lock:${id}`))) break; // the other run failed
  }
  emit({ type: "error", code: "model_failed", detail: "parallel run did not finish" });
}

/** Local dev only: keep every real model response as a fixture (CLAUDE.md budget rule). */
async function saveLocalFixture(videoId: string, model: string, data: unknown) {
  if (process.env.VERCEL) return;
  try {
    const { mkdir, writeFile } = await import("node:fs/promises");
    const path = await import("node:path");
    const dir = path.join(process.cwd(), "fixtures", "pipeline");
    await mkdir(dir, { recursive: true });
    await writeFile(
      path.join(dir, `${videoId}--${model.replace(/[/:]/g, "_")}--${EXTRACT_PROMPT_VERSION}.json`),
      JSON.stringify(data, null, 2),
    );
  } catch (e) {
    console.warn("[pipeline] fixture not saved", (e as Error).message);
  }
}
