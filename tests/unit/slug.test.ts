import { describe, expect, it } from "vitest";
import { dishSlug, idFromSlug, recipeSlug, splitRecipeId, videoUrlForId } from "@/lib/recipe/slug";

describe("recipe slug", () => {
  it("round-trips plain and dish IDs", () => {
    for (const id of ["youtube:nRPmoioNisI", "youtube:nRPmoioNisI.paneer-lababdar", "instagram:DS2ESuHDACk"]) {
      expect(idFromSlug(recipeSlug(id))).toBe(id);
    }
  });
  it("slugifies dish names", () => {
    expect(dishSlug("Paneer Lababdar")).toBe("paneer-lababdar");
    expect(dishSlug("पनीर")).toBeNull();
  });
  it("rejects junk and splits IDs", () => {
    expect(idFromSlug("nonsense")).toBeNull();
    expect(splitRecipeId("youtube:abcde.x-y")).toEqual({ base: "youtube:abcde", dish: "x-y" });
    expect(videoUrlForId("youtube:abcde.x-y")).toBe("https://www.youtube.com/watch?v=abcde");
  });
});
