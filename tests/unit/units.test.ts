import { describe, expect, it } from "vitest";
import { displayAmount, friendly } from "@/lib/recipe/units";
import { idFromSlug, recipeSlug } from "@/lib/recipe/slug";

const ing = (qty: number | null, unit: string | null, provenance = "stated_text", qtyMax: number | null = null) => ({ qty, qtyMax, unit, provenance });

describe("units", () => {
  it("rounds to friendly fractions", () => {
    expect(friendly(1.5)).toBe("1½");
    expect(friendly(0.25)).toBe("¼");
    expect(friendly(0.33)).toBe("⅓");
    expect(friendly(2)).toBe("2");
    expect(friendly(0.98)).toBe("1");
    expect(friendly(7.3)).toBe("7½");
    expect(friendly(250)).toBe("250");
  });
  it("shows katori first with the original cup", () => {
    expect(displayAmount(ing(1, "cup"))).toEqual({ primary: "1½ katori", original: "1 cup" });
    expect(displayAmount(ing(2, "cups"), 0.5)).toEqual({ primary: "1½ katori", original: "1 cup" });
  });
  it("keeps spoons, grams and counts", () => {
    expect(displayAmount(ing(1, "tbsp"))).toEqual({ primary: "1 tbsp", original: null });
    expect(displayAmount(ing(200, "g"), 2)).toEqual({ primary: "400 g", original: null });
    expect(displayAmount(ing(2, null))).toEqual({ primary: "2", original: null });
  });
  it("marks vague ranges with about", () => {
    expect(displayAmount(ing(1, "tsp", "vague", 2))).toEqual({ primary: "about 1 to 2 tsp", original: null });
    expect(displayAmount(ing(null, null, "vague"))).toEqual({ primary: null, original: null });
  });
  it("round-trips slugs", () => {
    expect(recipeSlug("youtube:nRPmoioNisI")).toBe("yt-nRPmoioNisI");
    expect(idFromSlug("yt-nRPmoioNisI")).toBe("youtube:nRPmoioNisI");
    expect(idFromSlug("ig-DfUnq4vCO9D")).toBe("instagram:DfUnq4vCO9D");
    expect(idFromSlug("../etc")).toBeNull();
  });
});
