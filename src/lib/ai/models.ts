/**
 * Model IDs live here and nowhere else. Verified against GET /api/v1/models on 13-14 Dec 2026.
 * Choice measured in Spike 1 (docs/spikes.md, DECISIONS D-11).
 */
export const MODELS = {
  /** Default extraction: concrete checkpoints at ~$0.025 per 9-min video, ~$0.008 per Short. */
  extract: "google/gemini-3.5-flash-lite",
  /** Fallbacks, in order, for outages or a failed validation retry. */
  extractFallbacks: ["google/gemini-3.8-flash", "google/gemini-3.1-flash-lite"],
  /** Ask and the text gate: text only, cheapest model that was good enough. */
  text: "google/gemini-3.5-flash-lite",
} as const;

/** Only Google AI Studio accepts YouTube URLs (Vertex needs base64). Slug verified in provider docs. */
export const YOUTUBE_URL_PROVIDER = "google-ai-studio";
