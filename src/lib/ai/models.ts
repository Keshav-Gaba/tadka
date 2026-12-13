/**
 * Model IDs in one place (D-11). Prices are USD per million tokens, measured from
 * OpenRouter `usage.cost_details` in Phase 0 (fixtures/spike1), used only for the
 * pre-call cost guard. Real spend always comes from `usage.cost`.
 */
export const MODELS = {
  extract: "google/gemini-3.5-flash-lite",
  extractFallbacks: ["google/gemini-3.8-flash"],
  text: "google/gemini-3.5-flash-lite",
} as const;

export const YOUTUBE_URL_PROVIDER = "google-ai-studio";

export const PRICES: Record<string, { inPerM: number; outPerM: number }> = {
  "google/gemini-3.5-flash-lite": { inPerM: 0.3, outPerM: 2.5 },
  "google/gemini-3.8-flash": { inPerM: 0.75, outPerM: 3.75 },
  "google/gemini-3.1-flash-lite": { inPerM: 0.25, outPerM: 1.5 },
};

/** Gemini 3.x measured ~91 video tokens per second (17,290 for 190 s); 100 leaves headroom. */
export const VIDEO_TOKENS_PER_SEC = 100;
