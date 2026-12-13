/** Model IDs live here and nowhere else. Verified against GET /api/v1/models on 13 Dec 2026. */
export const MODELS = {
  extract: "google/gemini-3.1-flash-lite",
  /** Spike comparison only. */
  extractStrong: "google/gemini-3.8-flash",
  extractCheap: "google/gemini-2.5-flash-lite",
} as const;

/** Only Google AI Studio accepts YouTube URLs (Vertex needs base64). Slug verified in provider docs. */
export const YOUTUBE_URL_PROVIDER = "google-ai-studio";
