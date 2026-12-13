import { z } from "zod";

/** Stage 3 text gate: a tiny text-only call (~$0.0005) before any video spend. */
export const GATE_PROMPT_VERSION = "g1";

export const GateResult = z.object({
  looksLikeRecipe: z.enum(["yes", "no", "unsure"]),
  textHasFullRecipe: z.boolean().describe("The text alone lists ingredients with amounts AND the method"),
  reason: z.string().describe("Under 15 words"),
});
export type GateResult = z.infer<typeof GateResult>;

export function gateJsonSchema() {
  return z.toJSONSchema(GateResult, { target: "draft-7", io: "input" });
}

export function gatePrompt(m: { title?: string | null; author?: string | null; text?: string | null }) {
  return `Decide from text alone whether a video teaches how to cook a dish.

Title: ${m.title ?? "(unknown)"}
Creator: ${m.author ?? "(unknown)"}
Text: ${m.text?.trim() ? m.text.slice(0, 4000) : "(none)"}

looksLikeRecipe:
- "yes": it clearly teaches a dish or drink (recipe, "how to make", ingredient list, cooking channel).
- "no": ONLY when it is clearly not a recipe: music, gaming, news, a vlog or review with no cooking taught, a mukbang, a restaurant visit.
- "unsure": anything else, including food titles with no text. When in doubt, say "unsure"; the video will be checked.
textHasFullRecipe: true only if the text itself lists the ingredients with amounts and the method steps.

Return only JSON.`;
}
