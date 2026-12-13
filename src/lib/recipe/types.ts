import { z } from "zod";
import { CompletenessItem, Provenance } from "./schema";

/**
 * The production Recipe (docs/architecture.md section 4): what the UI, cache and share links use.
 * Built in code from the model's ExtractedRecipe by `postProcess()`. Positions are seconds here.
 */

export const SAFETY_RULE_IDS = [
  "chicken",
  "meat_mutton",
  "fish_seafood",
  "egg",
  "pressure_cooker",
  "hot_oil",
  "kidney_beans",
] as const;
export const SafetyRuleId = z.enum(SAFETY_RULE_IDS);
export type SafetyRuleId = z.infer<typeof SafetyRuleId>;

const MinMax = z.object({ minMinutes: z.number(), maxMinutes: z.number() });

export const RecipeIngredient = z.object({
  id: z.string(),
  name: z.string(),
  qty: z.number().nullable(),
  qtyMax: z.number().nullable(),
  unit: z.string().nullable(),
  rawText: z.string().nullable(),
  provenance: Provenance,
  evidenceSec: z.number().nullable(),
  prepNote: z.string().nullable(),
  group: z.string().nullable(),
  swap: z.object({ name: z.string(), note: z.string() }).nullable(),
});
export type RecipeIngredient = z.infer<typeof RecipeIngredient>;

export const RecipeStep = z.object({
  n: z.number(),
  title: z.string(),
  text: z.string(),
  ingredientIds: z.array(z.string()),
  clip: z.object({ startSec: z.number(), endSec: z.number() }).nullable(),
  heat: z.enum(["low", "medium", "high", "off"]).nullable(),
  timerSec: z.number().nullable(),
  timerProvenance: Provenance.nullable(),
  checkpoint: z.object({
    cue: z.string(),
    cueShort: z.string(),
    senses: z.array(z.enum(["look", "smell", "sound", "feel", "taste"])),
    timeRange: MinMax.nullable(),
    lookAtSec: z.number().nullable(),
    whistles: z.number().nullable(),
  }),
  fixes: z.array(z.object({ symptom: z.string(), fix: z.string() })),
  safety: z.array(SafetyRuleId),
});
export type RecipeStep = z.infer<typeof RecipeStep>;

export const PipelinePath = z.enum(["youtube_video", "instagram_video", "instagram_caption", "sample"]);
export type PipelinePath = z.infer<typeof PipelinePath>;

export const Recipe = z.object({
  id: z.string(),
  schemaVersion: z.literal(1),
  source: z.object({
    platform: z.enum(["youtube", "instagram"]),
    url: z.string(),
    videoId: z.string(),
    title: z.string().nullable(),
    author: z.string().nullable(),
    authorUrl: z.string().nullable(),
    durationSec: z.number().nullable(),
    thumbnailUrl: z.string().nullable(),
    hasVideo: z.boolean(),
    /** 9:16 (Shorts, Reels) or 16:9; drives the clip frame. */
    vertical: z.boolean(),
  }),
  isRecipe: z.literal(true),
  otherRecipesInVideo: z.array(z.string()),
  title: z.string(),
  nativeTitle: z.string().nullable(),
  cuisine: z.string().nullable(),
  difficulty: z.enum(["easy", "medium", "involved"]),
  servings: z.object({ value: z.number(), provenance: Provenance }),
  totalTime: MinMax.extend({ provenance: Provenance }),
  languageDetected: z.string().nullable(),
  sourcesUsed: z.array(z.enum(["description", "caption", "video_audio", "video_frames"])),
  ingredients: z.array(RecipeIngredient),
  prep: z.array(
    z.object({ id: z.string(), text: z.string(), ingredientIds: z.array(z.string()), kind: z.enum(["chop", "measure", "soak", "ready"]) }),
  ),
  steps: z.array(RecipeStep),
  completeness: z.array(CompletenessItem),
  meta: z.object({
    model: z.string(),
    promptVersion: z.string(),
    costUsd: z.number(),
    tokensIn: z.number(),
    tokensOut: z.number(),
    latencyMs: z.number(),
    createdAt: z.string(),
    pipelinePath: PipelinePath,
  }),
});
export type Recipe = z.infer<typeof Recipe>;

/** A refusal is cached too, so a repeat non-recipe link also costs $0. */
export const Refusal = z.object({
  id: z.string(),
  refused: z.literal(true),
  reason: z.enum(["not_food", "food_but_no_recipe", "multiple_unclear"]),
  title: z.string().nullable(),
  createdAt: z.string(),
  costUsd: z.number(),
});
export type Refusal = z.infer<typeof Refusal>;
