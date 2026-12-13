import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("cn", () => {
  it("keeps a colour next to a custom font size", () => {
    expect(cn("text-primary-foreground", "text-body-lg")).toBe("text-primary-foreground text-body-lg");
  });
  it("still dedupes two custom sizes", () => {
    expect(cn("text-body", "text-title")).toBe("text-title");
  });
  it("dedupes custom radii", () => {
    expect(cn("rounded-chip", "rounded-card")).toBe("rounded-card");
  });
});
