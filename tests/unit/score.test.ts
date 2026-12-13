import { describe, expect, it } from "vitest";
import { gtAmountIsStated, nameSimilarity, scoreRecipe, toScorable, type GroundTruth } from "@/lib/eval/score";

describe("eval scoring", () => {
  it("matches native and English names", () => {
    expect(nameSimilarity("cumin seeds", "jeera (cumin seeds)")).toBe(1);
    expect(nameSimilarity("coriander seeds", "coriander powder")).toBeLessThan(0.5);
  });
  it("knows when GT gives no amount", () => {
    expect(gtAmountIsStated("to taste")).toBe(false);
    expect(gtAmountIsStated("2 tbsp")).toBe(true);
    expect(gtAmountIsStated(null)).toBe(false);
  });
  it("flags an untagged invented amount and reads both clip formats", () => {
    const gt: GroundTruth = {
      id: "youtube:x", is_recipe: true, reviewed_by_human: false,
      ingredients: [{ name: "salt", amount: "to taste", where: "" }, { name: "onion", amount: "2", where: "" }],
      steps: [{ n: 1, summary: "fry onion", start_sec: 10 }],
    };
    const r = toScorable({
      isRecipe: true,
      ingredients: [{ name: "salt", qty: 1, provenance: "spoken" }, { name: "onions", qty: 2, provenance: "stated_text" }],
      steps: [{ title: "Fry onion", text: "Fry the onion", clip: { start: "0:12" } }],
    });
    const s = scoreRecipe(gt, r);
    expect(s.ingredientRecall).toBe(1);
    expect(s.invented).toHaveLength(1);
    expect(s.clipErrors).toEqual([2]);
    expect(toScorable({ isRecipe: true, ingredients: [], steps: [{ title: "", text: "", clip: { startSec: 7 } }] }).steps[0].clipStartSec).toBe(7);
  });
});
