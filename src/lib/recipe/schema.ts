import { z } from "zod";

/**
 * Recipe data model (docs/architecture.md section 4). Zod is the source of truth.
 * `ExtractedRecipe` is what the model returns; `Recipe` adds fields filled by code
 * (id, source, safety, meta).
 */

export const Provenance = z.enum(["stated_text", "spoken", "on_screen", "estimated", "vague"]);
export type Provenance = z.infer<typeof Provenance>;

/**
 * Timestamps come from the model as "M:SS" strings, never bare numbers.
 * Spike 1 finding: flash-lite models wrote 8:08 as the number 808 when asked for seconds.
 */
export const Timestamp = z
  .string()
  .regex(/^\d{1,3}:[0-5]\d$/)
  .describe('Position in the video as "M:SS", e.g. "0:07", "4:32", "12:05"');

export function timestampToSec(ts: string): number {
  const [m, s] = ts.split(":").map(Number);
  return m * 60 + s;
}

const MinMax = z.object({ minMinutes: z.number().nonnegative(), maxMinutes: z.number().nonnegative() });

export const Ingredient = z.object({
  id: z.string().describe('Stable id like "i1"'),
  name: z.string().describe('English name, with the native name kept: "hing (asafoetida)"'),
  qty: z.number().nullable().describe("Number as given or estimated; null if no number at all"),
  qtyMax: z.number().nullable().optional().describe("Upper end of a range, for vague amounts"),
  unit: z.string().nullable().describe('"tsp", "tbsp", "cup", "g", "ml", "piece", or null'),
  rawText: z.string().nullable().optional().describe('Creator\'s own words for the amount: "a little", "thoda sa"'),
  provenance: Provenance,
  evidenceAt: Timestamp.nullable().optional().describe("Where in the video the amount is said or shown"),
  prepNote: z.string().nullable().optional(),
  group: z.string().nullable().optional(),
  swap: z
    .object({ name: z.string(), note: z.string() })
    .nullable()
    .optional()
    .describe("Indian pantry swap, only when the original is hard to find in India"),
});

export const Step = z.object({
  n: z.number().int().positive(),
  title: z.string().describe('2 to 5 words: "Brown the onions"'),
  text: z.string().describe("Imperative, at most 2 sentences"),
  ingredientIds: z.array(z.string()),
  clip: z.object({ start: Timestamp, end: Timestamp }).nullable(),
  heat: z.enum(["low", "medium", "high", "off"]).nullable().optional(),
  timerSec: z.number().nullable().optional(),
  timerProvenance: Provenance.nullable().optional(),
  checkpoint: z.object({
    cue: z.string().describe("What it should look, smell or sound like when this step is done"),
    cueShort: z.string().describe("6 to 10 words"),
    senses: z.array(z.enum(["look", "smell", "sound", "feel", "taste"])),
    timeRange: MinMax.nullable().optional().describe("On a home gas stove, medium heat"),
    lookAt: Timestamp.nullable().optional().describe('The "Show me" moment in the video'),
    whistles: z.number().nullable().optional(),
  }),
  fixes: z.array(z.object({ symptom: z.string(), fix: z.string() })).describe("2 or 3 likely failures at THIS step"),
});

export const CompletenessItem = z.object({
  kind: z.enum(["missing_amount", "unlisted_ingredient", "recipe_not_in_video", "partial_steps", "unclear_audio"]),
  text: z.string(),
});

export const ExtractedRecipe = z.object({
  isRecipe: z.boolean(),
  refusalReason: z.enum(["not_food", "food_but_no_recipe", "multiple_unclear"]).nullable().optional(),
  otherRecipesInVideo: z.array(z.string()).nullable().optional(),
  title: z.string(),
  nativeTitle: z.string().nullable().optional(),
  cuisine: z.string().nullable().optional(),
  difficulty: z.enum(["easy", "medium", "involved"]),
  servings: z.object({ value: z.number().positive(), provenance: Provenance }),
  totalTime: MinMax.extend({ provenance: Provenance }),
  languageDetected: z.string().nullable().optional(),
  sourcesUsed: z.array(z.enum(["description", "caption", "video_audio", "video_frames"])),
  ingredients: z.array(Ingredient),
  prep: z.array(
    z.object({
      id: z.string(),
      text: z.string(),
      ingredientIds: z.array(z.string()),
      kind: z.enum(["chop", "measure", "soak", "ready"]),
    }),
  ),
  steps: z.array(Step),
  completeness: z.array(CompletenessItem),
});
export type ExtractedRecipe = z.infer<typeof ExtractedRecipe>;

/** JSON schema sent as response_format. */
export function extractedRecipeJsonSchema() {
  return z.toJSONSchema(ExtractedRecipe, { target: "draft-7", io: "input" });
}
