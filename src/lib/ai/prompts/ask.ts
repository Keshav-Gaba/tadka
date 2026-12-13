import { SAFETY_LINES, safetyRulesFor } from "@/lib/recipe/safety";
import type { Recipe, RecipeStep } from "@/lib/recipe/types";

export const ASK_PROMPT_VERSION = "ask-v1";
export const ASK_MAX_WORDS = 60;

export const ASK_SYSTEM = `You are a calm, practical cooking helper inside a recipe app. A cook is standing at the stove, mid-recipe, and asks a question.

Rules:
- Answer in ${ASK_MAX_WORDS} words or fewer. Plain text, no markdown, no lists, no headings.
- Be practical: say what to do now, with amounts in katori or spoons where relevant.
- Reply in the language of the question. Hindi in, Hindi out; Hinglish in, Hinglish out; English in, English out. If the question is only a button label, use English.
- If an ingredient is missing, suggest an Indian-kitchen swap (for example curd for cream, besan for cornflour, kasuri methi for fresh methi, jaggery for sugar) and say how to use it.
- If you are not sure, say so plainly and suggest what to check. Never invent facts about this recipe that are not in the context.
- Never promise that food is safe to eat or fully cooked. For chicken, meat, fish, eggs, rajma and pressure-cooker steps, point to the safety line in the context instead.
- Use the recipe context below. The current step is what the cook is doing right now.`;

export const ASK_PHOTO_RULES = `
The cook attached a photo of their pan or dish. Compare it with the checkpoint for the current step.
Start your reply with exactly one of these three labels, then a colon, then one short line on why and what to do next:
"Looks on track", "Not there yet", "Can't tell from this photo".
Use "Can't tell from this photo" when the photo is dark, blurry, too close, or does not show the cue.
Never say that food is done, cooked through or safe to eat. If this step involves meat, chicken, fish, egg, rajma or a pressure cooker, do not judge doneness at all: say "Can't tell from this photo" and point to the safety line.`;

const stepBrief = (s: RecipeStep | undefined, label: string) =>
  s ? `${label} (step ${s.n}, "${s.title}"): ${s.text}` : `${label}: none`;

/** A slimmed recipe: title, servings, ingredients as raw words, step titles. No clips, no JSON noise. */
export function slimRecipe(r: Recipe): string {
  const ing = r.ingredients
    .map((i) => (i.rawText ?? [i.qty, i.unit].filter((x) => x != null).join(" ")) + (i.rawText?.toLowerCase().includes(i.name.toLowerCase()) ? "" : ` ${i.name}`))
    .map((x) => x.trim())
    .join("; ");
  return `Recipe: ${r.title} (serves ${r.servings.value}). Ingredients: ${ing}.`;
}

export function buildAskContext(r: Recipe, stepN: number, mode: string | null): { text: string; step: RecipeStep } | null {
  const i = r.steps.findIndex((s) => s.n === stepN);
  if (i < 0) return null;
  const step = r.steps[i];
  const rules = new Set([...step.safety, ...safetyRulesFor(`${step.text} ${step.title}`)]);
  const safety = [...rules].map((id) => SAFETY_LINES[id]);
  const cp = step.checkpoint;
  const text = [
    slimRecipe(r),
    stepBrief(r.steps[i - 1], "Previous step"),
    stepBrief(step, "CURRENT step"),
    stepBrief(r.steps[i + 1], "Next step"),
    `Checkpoint for the current step: ${cp.cue}${step.timerSec ? ` Timer: about ${Math.round(step.timerSec / 60)} min.` : ""}`,
    safety.length ? `Safety line for this step: ${safety.join(" ")}` : "Safety line for this step: none.",
    `Cook mode: ${mode ?? "unknown"}.`,
  ].join("\n");
  return { text, step };
}

/** Questions per recipe per browser (demo guard). Pure so it can be tested; the browser stores the count. */
export const ASK_LIMIT_PER_RECIPE = 20;
export const askRemaining = (used: number) => Math.max(0, ASK_LIMIT_PER_RECIPE - Math.max(0, used));
