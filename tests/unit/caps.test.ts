import { describe, expect, it } from "vitest";
import { checkGuards, estimateExtractionCostUsd, spendCaps } from "@/lib/limits/caps";
import { parseIsoDuration } from "@/lib/sources/iso-duration";

const caps = { dailyUsd: 1, totalUsd: 15 };
const M = "google/gemini-3.5-flash-lite";

describe("cost guards", () => {
  it("estimates close to measured cost (8:53 video measured $0.025)", () => {
    const e = estimateExtractionCostUsd(533, M);
    expect(e).toBeGreaterThan(0.025);
    expect(e).toBeLessThan(0.05);
  });
  it("refuses over 25 minutes", () => {
    expect(checkGuards({ durationSec: 26 * 60, model: M, spentTodayUsd: 0, spentTotalUsd: 0, caps })).toMatchObject({ ok: false, code: "too_long" });
  });
  it("allows a 25-minute video under the per-recipe cap", () => {
    expect(checkGuards({ durationSec: 25 * 60, model: M, spentTodayUsd: 0, spentTotalUsd: 0, caps }).ok).toBe(true);
  });
  it("refuses an unknown model that would cost too much", () => {
    expect(checkGuards({ durationSec: 25 * 60, model: "x/expensive", spentTodayUsd: 0, spentTotalUsd: 0, caps })).toMatchObject({ ok: false, code: "too_expensive" });
  });
  it("enforces the daily and total caps", () => {
    expect(checkGuards({ durationSec: 60, model: M, spentTodayUsd: 0.999, spentTotalUsd: 1, caps })).toMatchObject({ ok: false, code: "daily_cap" });
    expect(checkGuards({ durationSec: 60, model: M, spentTodayUsd: 0, spentTotalUsd: 14.999, caps })).toMatchObject({ ok: false, code: "total_cap" });
  });
  it("reads caps from env with safe defaults", () => {
    expect(spendCaps({})).toEqual({ dailyUsd: 1, totalUsd: 15 });
    expect(spendCaps({ DAILY_SPEND_CAP_USD: "2", TOTAL_SPEND_CAP_USD: "abc" })).toEqual({ dailyUsd: 2, totalUsd: 15 });
  });
  it("parses ISO durations", () => {
    expect(parseIsoDuration("PT8M53S")).toBe(533);
    expect(parseIsoDuration("PT1H2M3S")).toBe(3723);
    expect(parseIsoDuration("P0D")).toBe(0);
    expect(parseIsoDuration("junk")).toBeNull();
  });
});
