import { describe, expect, it } from "vitest";
import { normaliseClip, postProcess, type SourceInfo } from "@/lib/recipe/post-process";
import type { ExtractedRecipe } from "@/lib/recipe/schema";
import { safetyRulesFor } from "@/lib/recipe/safety";

const source: SourceInfo = {
  platform: "youtube", videoId: "abc", url: "https://www.youtube.com/watch?v=abc", title: "T", author: "A",
  authorUrl: null, durationSec: 120, thumbnailUrl: null, vertical: false, hasVideo: true,
};
const meta = { model: "m", promptVersion: "v3", costUsd: 0.01, tokensIn: 1, tokensOut: 1, latencyMs: 1, pipelinePath: "youtube_video" as const };

function extracted(over: Partial<ExtractedRecipe> = {}): ExtractedRecipe {
  return {
    isRecipe: true, title: "Jeera rice", difficulty: "easy",
    servings: { value: 2, provenance: "estimated" },
    totalTime: { minMinutes: 20, maxMinutes: 25, provenance: "estimated" },
    sourcesUsed: ["video_audio"],
    ingredients: [
      { id: "i1", name: "jeera (cumin seeds)", qty: 1, unit: "tsp", provenance: "spoken" },
      { id: "i2", name: "salt", qty: null, unit: null, rawText: "to taste", provenance: "on_screen" },
      { id: "i3", name: "chicken", qty: 500, unit: "g", provenance: "stated_text" },
    ],
    prep: [],
    steps: [
      {
        n: 7, title: "Temper", text: "Add jeera to hot ghee.", ingredientIds: ["i1", "nope"],
        clip: { start: "0:10", end: "0:12" },
        checkpoint: { cue: "Seeds crackle", cueShort: "Crackling seeds", senses: ["sound"], lookAt: "0:11" },
        fixes: [{ symptom: "a", fix: "b" }],
      },
      {
        n: 9, title: "Add chicken", text: "Add the chicken and cook.", ingredientIds: ["i3"],
        clip: { start: "5:00", end: "5:20" },
        checkpoint: { cue: "x", cueShort: "y", senses: ["look"] },
        fixes: [],
      },
    ],
    completeness: [],
    ...over,
  };
}

describe("postProcess", () => {
  it("forces vague when there is no number", () => {
    const r = postProcess(extracted(), source, meta);
    if (!r.ok) throw new Error("refused");
    expect(r.recipe.ingredients.find((i) => i.id === "i2")!.provenance).toBe("vague");
    expect(r.recipe.ingredients.find((i) => i.id === "i1")!.provenance).toBe("spoken");
  });
  it("converts M:SS, pads short clips, drops clips past the end, renumbers steps", () => {
    const r = postProcess(extracted(), source, meta);
    if (!r.ok) throw new Error("refused");
    expect(r.recipe.steps.map((s) => s.n)).toEqual([1, 2]);
    expect(r.recipe.steps[0].clip).toEqual({ startSec: 8, endSec: 16 });
    expect(r.recipe.steps[0].checkpoint.lookAtSec).toBe(11);
    expect(r.recipe.steps[1].clip).toBeNull(); // 5:00 is past a 2:00 video
    expect(r.recipe.steps[0].ingredientIds).toEqual(["i1"]);
  });
  it("attaches safety from step text and ingredient names; no code-side amounts note (D-22)", () => {
    const r = postProcess(extracted(), source, meta);
    if (!r.ok) throw new Error("refused");
    expect(r.recipe.steps[1].safety).toEqual(["chicken"]);
    expect(r.recipe.completeness.some((c) => c.kind === "missing_amount")).toBe(false);
  });
  it("refuses non-recipes", () => {
    const r = postProcess(extracted({ isRecipe: false, refusalReason: "not_food", steps: [], ingredients: [] }), source, meta);
    expect(r.ok).toBe(false);
  });
  it("drops all clips for caption-only sources", () => {
    const r = postProcess(extracted(), { ...source, hasVideo: false }, meta);
    if (!r.ok) throw new Error("refused");
    expect(r.recipe.steps.every((s) => s.clip === null)).toBe(true);
    expect(r.recipe.source.hasVideo).toBe(false);
  });
});

describe("normaliseClip", () => {
  it("handles missing or reversed ends and the video length", () => {
    expect(normaliseClip(30, null, 600)).toEqual({ startSec: 28, endSec: 42 });
    expect(normaliseClip(30, 20, 600)).toEqual({ startSec: 28, endSec: 42 });
    expect(normaliseClip(0, 5, 600)).toEqual({ startSec: 0, endSec: 7 });
    expect(normaliseClip(115, 130, 120)).toEqual({ startSec: 113, endSec: 120 });
    expect(normaliseClip(null, 10, 600)).toBeNull();
  });
});

describe("safety rules", () => {
  it("matches English and Hindi keywords", () => {
    expect(safetyRulesFor("Pressure cook for 3 whistles")).toEqual(["pressure_cooker"]);
    expect(safetyRulesFor("Add murgh pieces")).toEqual(["chicken"]);
    expect(safetyRulesFor("Boil rajma")).toEqual(["kidney_beans"]);
    expect(safetyRulesFor("Deep fry the pakoras")).toEqual(["hot_oil"]);
    expect(safetyRulesFor("Whisk 2 eggs into the batter")).toEqual([]);
    expect(safetyRulesFor("Make a runny half fry egg")).toEqual(["egg"]);
    expect(safetyRulesFor("Chop the onions")).toEqual([]);
    expect(safetyRulesFor("Fry the snacks until golden. oil for frying")).toEqual(["hot_oil"]);
    expect(safetyRulesFor("Fry jeera in 1 tsp oil")).toEqual([]);
  });
});
