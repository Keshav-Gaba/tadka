import { z } from "zod";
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

const ingredientWords = (i: Recipe["ingredients"][number]) =>
  (
    (i.rawText ?? [i.qty, i.unit].filter((x) => x != null).join(" ")) +
    (i.rawText?.toLowerCase().includes(i.name.toLowerCase()) ? "" : ` ${i.name}`)
  ).trim();

const SlimStep = z.object({ n: z.number().int(), title: z.string().max(120), text: z.string().max(800) });

/** What the client sends with each question (D-23): the server never looks the recipe up. */
export const AskContext = z.object({
  title: z.string().max(200),
  servings: z.number().max(1000),
  ingredients: z.array(z.string().max(160)).max(80),
  prev: SlimStep.nullable(),
  current: SlimStep,
  next: SlimStep.nullable(),
  checkpoint: z.string().max(600),
  timerSec: z.number().nullable(),
  safety: z.array(z.string().max(400)).max(10),
});
export type AskContext = z.infer<typeof AskContext>;

/** Client side: slim the recipe it already holds down to what the model needs. */
export function toAskContext(r: Recipe, stepN: number): AskContext | null {
  const i = r.steps.findIndex((s) => s.n === stepN);
  if (i < 0) return null;
  const slim = (s: RecipeStep | undefined) => (s ? { n: s.n, title: s.title, text: s.text } : null);
  const step = r.steps[i];
  const rules = new Set([...step.safety, ...safetyRulesFor(`${step.text} ${step.title}`)]);
  return {
    title: r.title,
    servings: r.servings.value,
    ingredients: r.ingredients.map(ingredientWords),
    prev: slim(r.steps[i - 1]),
    current: { n: step.n, title: step.title, text: step.text },
    next: slim(r.steps[i + 1]),
    checkpoint: step.checkpoint.cue,
    timerSec: step.timerSec ?? null,
    safety: [...rules].map((id) => SAFETY_LINES[id]),
  };
}

const brief = (s: { n: number; title: string; text: string } | null, label: string) =>
  s ? `${label} (step ${s.n}, "${s.title}"): ${s.text}` : `${label}: none`;

/** Server side: the prompt context text, from the validated client payload. */
export function askContextText(c: AskContext, mode: string | null): string {
  return [
    `Recipe: ${c.title} (serves ${c.servings}). Ingredients: ${c.ingredients.join("; ")}.`,
    brief(c.prev, "Previous step"),
    brief(c.current, "CURRENT step"),
    brief(c.next, "Next step"),
    `Checkpoint for the current step: ${c.checkpoint}${c.timerSec ? ` Timer: about ${Math.round(c.timerSec / 60)} min.` : ""}`,
    c.safety.length ? `Safety line for this step: ${c.safety.join(" ")}` : "Safety line for this step: none.",
    `Cook mode: ${mode ?? "unknown"}.`,
  ].join("\n");
}

export function buildAskContext(r: Recipe, stepN: number, mode: string | null): { text: string } | null {
  const c = toAskContext(r, stepN);
  return c ? { text: askContextText(c, mode) } : null;
}

/** Questions per recipe per browser (demo guard). Pure so it can be tested; the browser stores the count. */
export const ASK_LIMIT_PER_RECIPE = 20;
export const askRemaining = (used: number) => Math.max(0, ASK_LIMIT_PER_RECIPE - Math.max(0, used));
