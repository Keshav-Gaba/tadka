/**
 * Extraction prompt. v0 = Phase 0 spike (rough). Phase 2 writes the production version.
 * Rules mirror docs/product-spec.md section 5 (trust rules).
 */
export const EXTRACT_PROMPT_VERSION = "v1-spike";

export function extractPrompt(meta: { title?: string; author?: string; description?: string }) {
  return `You turn a cooking video into a recipe a home cook in India can follow at the stove.

You are given the video itself (watch the frames, read on-screen text, listen to the audio) and its metadata.
Metadata text is the most trusted source for amounts. If text and video disagree on an amount, use the text.

Title: ${meta.title ?? "(unknown)"}
Channel: ${meta.author ?? "(unknown)"}
Description: ${meta.description ? meta.description.slice(0, 6000) : "(not available)"}

Rules:
1. If this is not a recipe video (vlog, review, mukbang, meme), set isRecipe=false, give a refusalReason, and leave lists empty. Never invent a dish.
2. Amounts: record where each came from in "provenance": stated_text (description), spoken, on_screen, estimated (you guessed a number the video never gave), vague (creator gave words like "a little" / "thoda sa": keep their words in rawText and give a sensible range with qty and qtyMax). Never present a guess as stated.
3. Ingredient names in English, keeping native names: "hing (asafoetida)", "kasuri methi (dried fenugreek leaves)".
4. Steps: one cooking action per step (a long recipe usually has 6 to 12 steps). Imperative, at most 2 sentences. Each step gets clip.start and clip.end as "M:SS" positions in THIS video (for example "4:32"), covering the moment the action is shown, ideally 5 to 60 seconds long. Skip intros, chit-chat and sponsor segments. Be precise; these drive a looping clip.
5. Checkpoint per step: cue starts with what to see, smell or hear when the step is done ("Onions are deep golden and the oil starts to separate"). cueShort is 6 to 10 words. timeRange is realistic on a home gas stove on medium, not the edited video time. lookAt ("M:SS") is the best moment to show what "done" looks like. whistles for pressure-cooker steps.
6. fixes: 2 or 3 likely failures at THIS step, each with a concrete fix.
7. Do not write food-safety advice; code adds it.
8. swap only when an ingredient is hard to find in India (use Indian brands and staples, e.g. Amul fresh cream).
9. completeness: list in plain words anything missing (amounts never given, ingredient used but not listed, recipe says "link in bio", unclear audio).
10. If the video has several recipes, extract the first and list the others in otherRecipesInVideo.
11. Output English. languageDetected like "en", "hi", "hi-en".

Return only JSON matching the schema.`;
}
