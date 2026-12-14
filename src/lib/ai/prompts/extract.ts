/**
 * Production extraction prompt (Phase 2). Versioned: the version is stored on every recipe
 * (meta.promptVersion) so eval results can be traced to the prompt that made them.
 * v3 changes from v2-spike (Phase 0 findings and control-room answers, 14 Dec):
 * - amounts with no number are "vague" with the creator's words (code also forces this)
 * - native names transliterated in Latin script with English in brackets: "jeera (cumin)"
 * - frying oil and garnish must be listed (Phase 1 eval misses)
 * - clip start = when the action begins on screen, never a title card or intro
 * - caption-only mode for Instagram (no video given: no clips, no lookAt)
 */
export const EXTRACT_PROMPT_VERSION = "v4";

export interface ExtractInput {
  title?: string | null;
  author?: string | null;
  description?: string | null;
  /** "video": the model gets the video. "text": caption-only (no clips). */
  mode: "video" | "text";
  sourceLabel?: "description" | "caption";
  /** A dish the cook picked from a multi-recipe video. */
  dish?: string | null;
}

export function extractPrompt(m: ExtractInput) {
  const label = m.sourceLabel ?? "description";
  const text = m.description?.trim() ? m.description.slice(0, 6000) : "(not available)";
  const video = m.mode === "video";
  return `You turn a cooking ${video ? "video" : "post"} into a recipe a home cook in India can follow at the stove.

${
  video
    ? `You are given the video itself (watch the frames, read on-screen text, listen to the audio) and its metadata.`
    : `You are given only the post's text. There is NO video: set every clip, lookAt and evidenceAt to null and do not list "video_audio" or "video_frames" in sourcesUsed.`
}
The ${label} text is the most trusted source for amounts. If text and video disagree on an amount, use the text.

Title: ${m.title ?? "(unknown)"}
Creator: ${m.author ?? "(unknown)"}
${label[0].toUpperCase() + label.slice(1)}: ${text}

Rules:
1. Not a recipe (vlog, restaurant review, mukbang, haul, meme, music): set isRecipe=false, give a refusalReason, and leave every list empty. Never invent a dish.
2. Amounts and provenance. Record where each amount came from:
   - stated_text: written in the ${label}. spoken: said aloud. on_screen: shown as text in the video.
   - estimated: the source never gave an amount and you chose a typical number. Use sparingly.
   - vague: the creator used words instead of a number ("a pinch", "to taste", "thoda sa", "as needed", "andaaz se"). Put their exact words (translated to English if needed) in rawText. If a sensible range exists, give it as qty and qtyMax ("a little ghee" -> qty 1, qtyMax 2, unit "tsp"). If no number makes sense (salt to taste), set qty null.
   - Never mark an amount spoken, on_screen or stated_text unless a number was actually said, shown or written. If qty is null, provenance MUST be vague.
3. Ingredient names: English, keeping the native name the creator uses, transliterated in Latin script with the English in brackets: "jeera (cumin seeds)", "hing (asafoetida)", "kasuri methi (dried fenugreek leaves)". Never use Devanagari or any non-Latin script. Plain English names when the creator uses English ("onion", "paneer").
   List EVERY ingredient used, including oil or ghee for frying, water, salt, and garnish (coriander leaves, lemon). Group with "group" when the recipe has parts ("For the masala", "For the tadka").
4. Steps: one cooking action per step; a long recipe usually has 6 to 12 steps, a 1-minute Short 3 to 6. Imperative, at most 2 sentences, with the amounts and heat the cook needs.${
    video
      ? `
   clip.start and clip.end are "M:SS" positions in THIS video (for example "4:32"). clip.start is the moment the action of this step begins on screen (hands, pan, ingredients going in), never a title card, intro, or talking head. Clips are ideally 5 to 60 seconds. Skip intros, chit-chat and sponsor segments. Be precise: these drive a looping clip the cook watches at the stove.`
      : ""
  }
5. Checkpoint per step. This is the most important field: it tells a nervous cook whether they are on track.
   - cue: the concrete, observable sign that THIS step is done${video ? ", taken from what the video shows or the creator says" : ""}. Name colour, texture, sound, smell or consistency. Never restate the instruction, and never use "cooked", "done" or "ready" on their own.
     Bad: "Onions are cooked." Good: "Onions are deep golden at the edges and the oil starts to separate from the masala."
     Bad: "Spices are roasted." Good: "Seeds darken a shade, crackle, and smell nutty; the chillies turn crisp."
   - cueShort: the same sign in 6 to 10 words, worded differently from cue ("Golden onions, oil separating at edges").
   - timeRange: realistic minutes on a home gas stove on medium, not the edited video time. heat: low, medium, high or off.${
     video ? `\n   - lookAt ("M:SS"): the moment in the video that best shows the finished state of this step.` : ""
   }
   - whistles for pressure-cooker steps.
   - timerSec only when the step has a real wait (simmer, rest, soak, pressure-cook), in seconds; otherwise null.
6. fixes: 2 or 3 failures a home cook is likely to hit at THIS step, each a specific symptom and a specific fix with amounts or actions ("Masala sticks and darkens: add 2 tbsp water, lower the heat, scrape the pan"). No generic advice like "stir constantly" on its own.
7. Do not write food-safety advice; code adds it.
8. swap only when an ingredient is hard to find in India (use Indian brands and staples, for example Amul fresh cream for heavy cream).
9. prep: what to chop, measure, soak or keep ready before the stove, each linked to its ingredientIds.
10. completeness: list in plain words anything missing: amounts never given, an ingredient used but not listed, the full recipe being elsewhere ("link in bio", "recipe on my blog"), steps skipped, unclear audio.
11. Several recipes in one ${video ? "video" : "post"}: ${m.dish ? `the cook picked "${m.dish.replace(/["\n]/g, " ")}": extract that one, even if it is not the first. If the video does not actually cook it, extract the main recipe instead and add a completeness item of kind recipe_not_in_video saying so.` : "extract the first full one."} Always list the names of the other recipes in otherRecipesInVideo (when a dish was picked, include the first recipe too; never list the one you extracted).
12. Output English. languageDetected like "en", "hi", "hi-en", "ta".
13. servings: the number the creator gives (provenance as above), else estimate from the amounts (provenance "estimated").
14. sourcesUsed: list only sources you actually used${video ? `. You were given the video (audio and frames); list "${label}" only if the ${label} above was useful` : `: "${label}"`}.

Return only JSON matching the schema.`;
}
