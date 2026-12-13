import { safetyRulesFor } from "./safety";
import { timestampToSec, type ExtractedRecipe } from "./schema";
import type { PipelinePath, Recipe, RecipeIngredient, RecipeStep, Refusal } from "./types";

/**
 * Stage 5 of the pipeline (docs/architecture.md section 3): code only, no AI.
 * Turns the model's ExtractedRecipe into the production Recipe:
 * M:SS -> seconds, clamp and pad clips, force "vague" when there's no number,
 * attach fixed safety lines, tidy IDs, and add code-side completeness notes.
 */

export const CLIP_PAD_SEC = 2;
const MIN_CLIP_SEC = 4;
const DEFAULT_CLIP_SEC = 10;

export interface SourceInfo {
  platform: "youtube" | "instagram";
  videoId: string;
  url: string;
  title: string | null;
  author: string | null;
  authorUrl: string | null;
  durationSec: number | null;
  thumbnailUrl: string | null;
  vertical: boolean;
  hasVideo: boolean;
}

export interface CallMeta {
  model: string;
  promptVersion: string;
  costUsd: number;
  tokensIn: number;
  tokensOut: number;
  latencyMs: number;
  pipelinePath: PipelinePath;
  createdAt?: string;
}

const safeSec = (ts: string | null | undefined) => {
  if (!ts) return null;
  try {
    const s = timestampToSec(ts);
    return Number.isFinite(s) ? s : null;
  } catch {
    return null;
  }
};

/** Clamp to [0, duration], make sure end > start, then pad ±2 s. Returns null if the clip is outside the video. */
export function normaliseClip(
  start: number | null,
  end: number | null,
  durationSec: number | null,
): { startSec: number; endSec: number } | null {
  if (start == null) return null;
  const dur = durationSec ?? Infinity;
  if (start >= dur) return null;
  let s = Math.max(0, start);
  let e = end != null && end > s ? end : s + DEFAULT_CLIP_SEC;
  if (e - s < MIN_CLIP_SEC) e = s + MIN_CLIP_SEC;
  s = Math.max(0, s - CLIP_PAD_SEC);
  e = Math.min(dur, e + CLIP_PAD_SEC);
  if (e <= s) return null;
  return { startSec: s, endSec: e };
}

/**
 * Control-room rule (14 Dec): with no number, provenance can only be "vague".
 * Phase 0 saw "a pinch" and "to taste" come back as on_screen with qty null.
 */
export function normaliseProvenance(ing: { qty: number | null; provenance: RecipeIngredient["provenance"] }) {
  if (ing.qty == null) return "vague" as const;
  return ing.provenance;
}

const isTagged = (p: string) => p === "estimated" || p === "vague";

export function postProcess(
  x: ExtractedRecipe,
  source: SourceInfo,
  meta: CallMeta,
): { ok: true; recipe: Recipe } | { ok: false; refusal: Refusal } {
  const id = `${source.platform}:${source.videoId}`;
  const createdAt = meta.createdAt ?? new Date().toISOString();
  if (!x.isRecipe || x.steps.length === 0 || x.ingredients.length === 0) {
    return {
      ok: false,
      refusal: {
        id,
        refused: true,
        reason: x.refusalReason ?? (x.isRecipe ? "food_but_no_recipe" : "not_food"),
        title: source.title,
        createdAt,
        costUsd: meta.costUsd,
      },
    };
  }

  // Ingredient IDs must be unique; renumber duplicates and remember the mapping.
  const seen = new Set<string>();
  const ingredients: RecipeIngredient[] = x.ingredients.map((i, idx) => {
    let iid = i.id?.trim() || `i${idx + 1}`;
    while (seen.has(iid)) iid = `${iid}_${idx}`;
    seen.add(iid);
    const qty = typeof i.qty === "number" && i.qty > 0 ? i.qty : null;
    const qtyMax = qty != null && typeof i.qtyMax === "number" && i.qtyMax > qty ? i.qtyMax : null;
    return {
      id: iid,
      name: i.name.trim(),
      qty,
      qtyMax,
      unit: i.unit?.trim() || null,
      rawText: i.rawText?.trim() || null,
      provenance: normaliseProvenance({ qty, provenance: i.provenance }),
      evidenceSec: source.hasVideo ? safeSec(i.evidenceAt) : null,
      prepNote: i.prepNote?.trim() || null,
      group: i.group?.trim() || null,
      swap: i.swap ?? null,
    };
  });
  const byId = new Map(ingredients.map((i) => [i.id, i]));

  const steps: RecipeStep[] = x.steps.map((s, idx) => {
    const ingredientIds = s.ingredientIds.filter((iid) => byId.has(iid));
    const clip = source.hasVideo
      ? normaliseClip(safeSec(s.clip?.start), safeSec(s.clip?.end), source.durationSec)
      : null;
    let lookAtSec = source.hasVideo ? safeSec(s.checkpoint.lookAt) : null;
    if (lookAtSec != null && source.durationSec != null && lookAtSec >= source.durationSec) lookAtSec = null;
    const context = [s.title, s.text, ...ingredientIds.map((iid) => byId.get(iid)!.name)].join(" ");
    const timerSec = typeof s.timerSec === "number" && s.timerSec >= 10 ? Math.round(s.timerSec) : null;
    return {
      n: idx + 1,
      title: s.title.trim(),
      text: s.text.trim(),
      ingredientIds,
      clip,
      heat: s.heat ?? null,
      timerSec,
      timerProvenance: timerSec ? (s.timerProvenance ?? "estimated") : null,
      checkpoint: {
        cue: s.checkpoint.cue.trim(),
        cueShort: s.checkpoint.cueShort.trim(),
        senses: s.checkpoint.senses,
        timeRange:
          s.checkpoint.timeRange && s.checkpoint.timeRange.maxMinutes >= s.checkpoint.timeRange.minMinutes
            ? s.checkpoint.timeRange
            : null,
        lookAtSec,
        whistles: s.checkpoint.whistles ?? null,
      },
      fixes: s.fixes.slice(0, 3),
      safety: safetyRulesFor(context),
    };
  });

  const prep = x.prep.map((p, idx) => ({
    ...p,
    id: p.id?.trim() || `p${idx + 1}`,
    ingredientIds: p.ingredientIds.filter((iid) => byId.has(iid)),
  }));

  // Code-side completeness: the model's notes plus a count of tagged amounts if it didn't mention them.
  const completeness = [...x.completeness];
  const tagged = ingredients.filter((i) => isTagged(i.provenance)).length;
  if (tagged > 0 && !completeness.some((c) => c.kind === "missing_amount")) {
    completeness.push({
      kind: "missing_amount",
      text: `The video didn't give ${tagged === 1 ? "1 amount" : `${tagged} amounts`}. We've marked our estimates.`,
    });
  }
  if (source.hasVideo && steps.every((s) => s.clip == null)) {
    completeness.push({ kind: "partial_steps", text: "We couldn't match the steps to moments in the video." });
  }

  return {
    ok: true,
    recipe: {
      id,
      schemaVersion: 1,
      source: { ...source, hasVideo: source.hasVideo && steps.some((s) => s.clip != null) },
      isRecipe: true,
      otherRecipesInVideo: x.otherRecipesInVideo ?? [],
      title: x.title.trim(),
      nativeTitle: x.nativeTitle?.trim() || null,
      cuisine: x.cuisine?.trim() || null,
      difficulty: x.difficulty,
      servings: { value: Math.max(1, Math.round(x.servings.value)), provenance: x.servings.provenance },
      totalTime:
        x.totalTime.maxMinutes >= x.totalTime.minMinutes
          ? x.totalTime
          : { ...x.totalTime, maxMinutes: x.totalTime.minMinutes },
      languageDetected: x.languageDetected ?? null,
      sourcesUsed: x.sourcesUsed,
      ingredients,
      prep,
      steps,
      completeness,
      meta: {
        model: meta.model,
        promptVersion: meta.promptVersion,
        costUsd: meta.costUsd,
        tokensIn: meta.tokensIn,
        tokensOut: meta.tokensOut,
        latencyMs: meta.latencyMs,
        createdAt,
        pipelinePath: meta.pipelinePath,
      },
    },
  };
}
