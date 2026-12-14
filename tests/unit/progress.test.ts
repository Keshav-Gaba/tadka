import { describe, expect, it } from "vitest";
import { toggleId } from "@/lib/hooks/use-progress";

describe("toggleId", () => {
  it("adds then removes, once per call", () => {
    expect(toggleId(undefined, "p1")).toEqual(["p1"]);
    expect(toggleId(["p1"], "p2")).toEqual(["p1", "p2"]);
    expect(toggleId(["p1", "p2"], "p1")).toEqual(["p2"]);
  });
  it("does not mutate its input", () => {
    const a = ["p1"];
    toggleId(a, "p1");
    expect(a).toEqual(["p1"]);
  });
});
