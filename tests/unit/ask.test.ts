import { describe, expect, it } from "vitest";
import { ASK_LIMIT_PER_RECIPE, askRemaining, buildAskContext } from "@/lib/ai/prompts/ask";
import sample from "@/data/samples/yHLSvkxrKg0.json";
import type { Recipe } from "@/lib/recipe/types";

const recipe = sample as unknown as Recipe;

describe("ask", () => {
  it("counts down the demo guard and never goes negative", () => {
    expect(askRemaining(0)).toBe(ASK_LIMIT_PER_RECIPE);
    expect(askRemaining(19)).toBe(1);
    expect(askRemaining(25)).toBe(0);
  });
  it("builds context with current, previous and next step", () => {
    const c = buildAskContext(recipe, 2, "new");
    expect(c?.text).toContain("CURRENT step (step 2");
    expect(c?.text).toContain("Previous step (step 1");
    expect(c?.text).toContain("Next step (step 3");
    expect(c?.text).toContain("Cook mode: new");
  });
  it("returns null for an unknown step", () => {
    expect(buildAskContext(recipe, 99, null)).toBeNull();
  });
});
