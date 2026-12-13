/**
 * Model IDs in one place (D-11). Prices are USD per million tokens, measured from
 * OpenRouter `usage.cost_details` in Phase 0 (fixtures/spike1), used only for the
 * pre-call cost guard. Real spend always comes from `usage.cost`.
 */
export const MODELS = {
  extract: "google/gemini-3.5-flash-lite",
  extractFallbacks: ["google/gemini-3.8-flash", "google/gemini-3.5-flash-lite"],
  text: "google/gemini-3.5-flash-lite",
} as const;

/**
 * D-17: route by length. Lite's clip sync is fine on Shorts (100% within 3 s on the 60 s poha Short)
 * but weak on longer videos (25 to 38% on the 8:53 video); 3.8-flash held 88 to 100%.
 */
export const SHORT_VIDEO_MAX_SEC = 180;
export function extractModelFor(durationSec: number | null): string {
  return durationSec !== null && durationSec <= SHORT_VIDEO_MAX_SEC ? "google/gemini-3.5-flash-lite" : "google/gemini-3.8-flash";
}

export const YOUTUBE_URL_PROVIDER = "google-ai-studio";

export const PRICES: Record<string, { inPerM: number; outPerM: number }> = {
  "google/gemini-3.5-flash-lite": { inPerM: 0.3, outPerM: 2.5 },
  "google/gemini-3.8-flash": { inPerM: 0.75, outPerM: 3.75 },
  "google/gemini-3.1-flash-lite": { inPerM: 0.25, outPerM: 1.5 },
};

/** Gemini 3.x measured ~91 video tokens per second (17,290 for 190 s); 100 leaves headroom. */
export const VIDEO_TOKENS_PER_SEC = 100;
