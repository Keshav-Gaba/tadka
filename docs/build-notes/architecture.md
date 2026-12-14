# Architecture

Items marked **VERIFY** were true on 13 Dec 2026 according to official docs, but must be re-checked in the current docs before you rely on them. Record each result in `docs/spikes.md`.

## 1. Stack (decided; change only with a DECISIONS entry)

| Layer | Choice | Why |
|---|---|---|
| App | **Next.js (App Router) + TypeScript strict**, latest stable | One repo for UI and server routes; the key stays server-side |
| UI | Tailwind CSS + shadcn/ui + lucide-react, `next/font` | Polished, accessible primitives fast (see `design-system.md`) |
| Hosting | **Vercel Hobby** (free) | Zero-config Next.js, preview deploys, env vars. **VERIFY:** functions run up to 300 s with fluid compute; request bodies cap at 4.5 MB |
| Cache, cost log, rate limit | **Upstash Redis** via the Vercel Marketplace integration (free tier) | One click, env vars injected; KV is enough |
| AI | **OpenRouter**, OpenAI-compatible chat completions via `fetch` | The brief's budget. One wrapper, `lib/ai/openrouter.ts` |
| Validation | Zod | Every model response is parsed before use |
| Tests | Vitest (unit), Playwright (smoke and screenshots) | Fast and familiar |

Cloudflare (allowed by the brief) is not needed for v1, because Gemini handles audio and video natively. Keep Cloudflare Workers AI as the plan B for transcription (Whisper) if the spikes show a need. Log the reasoning in DECISIONS.

## 2. Models

- **Extraction:** `google/gemini-3.1-flash-lite` (**VERIFY** ID and price; listed at $0.25/M input and $1.50/M output, 1M context, text/image/audio/video input).
- **Comparison in the spike:** one stronger Gemini Flash-class model (find its current ID in `GET https://openrouter.ai/api/v1/models`). Pick the default on measured quality per cent, not on vibes.
- **Ask and photo check:** the same flash-lite model, text or image input.
- Model IDs live in one config file. Add a fallback model list for outages.

### Video input via OpenRouter (the key unlock)
- **VERIFY:** OpenRouter accepts a `video_url` content part. For **Gemini on Google AI Studio it accepts YouTube links directly**; Vertex does not take URLs. So YouTube extraction needs **no download on our server**. Pin the provider to Google AI Studio for URL requests with provider routing (check the exact provider slug and the `provider.only` / `order` syntax in the docs).
- For Instagram (if the spike gets the video file): fetch the mp4 on the server and send it as a base64 data URL (`video/mp4`). Reels are usually under 15 MB.
- **VERIFY:** whether OpenRouter passes Gemini options for frame rate or media resolution. If it does, use low resolution for long videos to cut cost.
- **VERIFY:** how to get the exact cost per request (the `usage` object, or the generation endpoint). Log real cost, not estimates.
- Structured output: use `response_format` with a JSON schema if the provider supports it, then validate with Zod. On a validation failure, retry once with the error message, then fail honestly.

## 3. Extraction pipeline: cheapest source first

```
POST /api/recipes { url }          // a link is the only input
 0. Normalise URL -> { platform, videoId }. Unsupported -> instant error.
    Cache lookup recipe:{platform}:{videoId}. Hit -> return ($0, <1 s).
 1. Free metadata (no AI):
    YouTube: Data API v3 videos.list (snippet, contentDetails) -> title, channel, description, duration, thumbnail.
             Fallback with no API key: oEmbed for title and thumbnail; duration unknown.
    Instagram: source adapter (section 5) -> caption, author, thumbnail, video file if obtainable.
 2. Guards (no AI): duration > 25 min -> refuse. Estimated cost (duration x ~300 tokens/s) over the per-request cap -> refuse.
    Daily or total spend cap reached -> refuse with the budget message.
 3. Text gate (tiny text call, ~$0.0005): from title + description/caption only.
    Returns { looksLikeRecipe: yes | no | unsure, textHasFullRecipe: bool }.
    "no" with high confidence -> refuse before spending on video. "unsure" -> continue.
 4. Main extraction (ONE multimodal call): video (YouTube URL or mp4) + the metadata text.
    Text amounts win over guesses. Returns the full Recipe JSON (section 4).
    Instagram caption only (video blocked) -> the same call, text only, ONLY if the gate says textHasFullRecipe.
    The recipe is marked "no clips". Otherwise -> the honest Instagram message.
 5. Post-processing (code, no AI): Zod validation; clamp timestamps to the duration;
    attach fixed safety lines (section 7); compute Indian units (section 8); completeness flags;
    is_recipe=false -> refusal response.
 6. Cache the recipe forever (by video ID) and log cost and latency per stage.
```

Why one main call and not a chain: every stage before it gathers evidence cheaply, and one call does the reasoning. Cost and latency stay predictable, and a failure is easy to debug, because you can see exactly what the model was given.

Why the video is read even when the description has the full recipe: the core of the product (step clips, checkpoints that describe what the video shows, "show me" moments) needs timestamps and visual cues that only the video has. The text still goes first, as the trusted source for amounts. Record this in DECISIONS (D-08) and measure the cost on both paths.

Why no YouTube transcript stage: YouTube often blocks transcript requests from cloud IPs, and Gemini already hears the audio from the URL. A transcript fetch would add a failure point without saving money.

## 4. Recipe data model (Zod is the source of truth; JSON schema generated from it)

```ts
type Provenance = "stated_text" | "spoken" | "on_screen" | "estimated" | "vague";
// UI shows ONLY an "estimated" tag, for "estimated" and "vague". The others are internal, for eval.

interface Recipe {
  id: string;                         // `${platform}:${videoId}`
  schemaVersion: 1;
  source: { platform: "youtube" | "instagram"; url?: string; videoId?: string;
            title?: string; author?: string; authorUrl?: string; durationSec?: number;
            thumbnailUrl?: string; hasVideo: boolean };   // hasVideo=false: caption-only Instagram recipe, no clips
  isRecipe: boolean;
  refusalReason?: "not_food" | "food_but_no_recipe" | "multiple_unclear";
  otherRecipesInVideo?: string[];     // "3 chutneys": extract the first, list the rest
  title: string;
  nativeTitle?: string;               // "Dal Tadka" / "दाल तड़का"
  cuisine?: string;
  difficulty: "easy" | "medium" | "involved";
  servings: { value: number; provenance: Provenance };
  totalTime: { minMinutes: number; maxMinutes: number; provenance: Provenance };
  languageDetected?: string;          // "hi-en"
  sourcesUsed: Array<"description" | "caption" | "video_audio" | "video_frames">;
  ingredients: Array<{
    id: string;                       // "i1"
    name: string;                     // "hing (asafoetida)"
    qty: number | null; qtyMax?: number | null; unit: string | null;   // as given or estimated
    rawText?: string;                 // creator's words: "a little", "thoda sa"
    provenance: Provenance;
    evidenceSec?: number;             // where in the video it was said or shown
    prepNote?: string;                // "finely chopped"
    group?: string;                   // "For the tadka"
    swap?: { name: string; note: string };   // Indian pantry swap, only when the original is hard to find in India
  }>;
  prep: Array<{ id: string; text: string; ingredientIds: string[]; kind: "chop" | "measure" | "soak" | "ready" }>;
  steps: Array<{
    n: number;
    title: string;                    // 2 to 5 words: "Brown the onions"
    text: string;                     // imperative, at most 2 sentences
    ingredientIds: string[];
    clip: { startSec: number; endSec: number } | null;
    heat?: "low" | "medium" | "high" | "off" | null;
    timerSec?: number | null;
    timerProvenance?: Provenance;
    checkpoint: {
      cue: string;                    // full version for "New to this"
      cueShort: string;               // 6 to 10 words for "I cook often"
      senses: Array<"look" | "smell" | "sound" | "feel" | "taste">;
      timeRange?: { minMinutes: number; maxMinutes: number } | null;   // on a home gas stove, medium
      lookAtSec?: number | null;      // the "Show me" moment
      whistles?: number | null;       // pressure-cooker steps
    };
    fixes: Array<{ symptom: string; fix: string }>;   // 2 or 3, likely failures at THIS step
    safety?: Array<SafetyRuleId>;     // filled by code, not the model
  }>;
  completeness: Array<{ kind: "missing_amount" | "unlisted_ingredient" | "recipe_not_in_video" | "partial_steps" | "unclear_audio"; text: string }>;
  meta: { model: string; costUsd: number; tokensIn: number; tokensOut: number; latencyMs: number; createdAt: string; pipelinePath: string };
}
```

## 5. Instagram adapter: the top build risk, so spike it first

Instagram blocks datacenter IPs aggressively, and often redirects to login. What works locally may fail on Vercel. **Test from the deployed environment, not just from localhost.**

Spike these, in order, against 5 public reels (food creators), from a deployed Vercel function:
- **A. Public embed page.** `https://www.instagram.com/reel/{shortcode}/embed/captioned/` with a normal browser user agent. Parse the caption, and the video URL if present. Free, no account.
- **B. Third-party scraper API** (for example an Apify Instagram reel actor on the free monthly credit). Reliable, but it is an extra account, an extra key and a terms-of-service grey area. **Only with Keshav's go-ahead from the control room.**
- **C. yt-dlp.** Works from home IPs, not from Vercel. Record the result for the write-up; don't ship it.

**Input stays link-only** (Keshav's call): no upload and no paste-text fallbacks. **Timebox the spike to 2 hours.** YouTube is the guaranteed path; don't let Instagram eat the build.

Decision rule:
- A gets the video for ≥ 3 of 5 reels from Vercel → ship Instagram with clips.
- A gets captions but not video → ship Instagram as caption-only ("no clips") for reels whose caption holds a full recipe; every other reel gets the honest message.
- A fails → v1 is YouTube-first. Instagram links get "We can't read Instagram Reels yet. YouTube links work best." B goes in the write-up as "what we'd do with another week".
Report the numbers either way, and don't start B without a go-ahead.

Shortcode parsing must handle `/reel/`, `/reels/`, `/p/`, query strings, and `instagr.am`.

## 6. API routes

| Route | Does |
|---|---|
| `POST /api/recipes` | Runs the pipeline. Returns `{ recipe }` or `{ error: { code, message, actions[] } }`. Streams stage updates (Server-Sent Events or NDJSON) for `ProcessingSteps` |
| `GET /api/recipes/[id]` | Cached recipe by ID (the shareable `/r/[id]` page uses it) |
| `POST /api/ask` | `{ recipeId, stepN, message }` → a short streamed answer. Context: the recipe JSON (slimmed), the current step, prior and next step, and the mode. No video |
| `POST /api/photo-check` (beta) | `{ recipeId, stepN, image }` → `{ verdict: "on_track" | "not_yet" | "cant_tell", reason }` |
| `GET /api/health` | Model reachability and budget remaining (no secrets) |
| `/admin/costs` | Simple page behind `ADMIN_TOKEN`: spend today and total, cost per recipe by path, cache hit rate |

## 7. Safety rules (fixed text, attached by code)

Match on ingredient names and step text (English and Hindi keywords). The model never writes safety text.

| Rule ID | Trigger keywords | Line shown |
|---|---|---|
| `chicken` | chicken, murgh | Cook chicken until the juices run clear and there is no pink at the thickest part. |
| `meat_mutton` | mutton, lamb, goat, keema, gosht | Cook mince all the way through; whole pieces until tender with no pink juices. |
| `fish_seafood` | fish, prawn, shrimp, machli, jhinga | Fish is done when it turns opaque and flakes easily. |
| `egg` | egg, anda (in an undercooked context: runny, half fry, mayo) | Runny eggs are not advised for young children, pregnant women or the elderly. |
| `pressure_cooker` | pressure cooker, cooker, whistle, seeti | Let the pressure drop on its own before opening. Never force the lid. |
| `hot_oil` | deep fry, talna, hot oil, tadka with water/wet | Keep water away from hot oil. Add wet ingredients slowly and stand back. |
| `kidney_beans` | rajma, kidney beans | Soak rajma and boil it hard until fully soft. Undercooked rajma can make you ill. |

## 8. Indian units (code, not the model)

Assumptions, shown in a tooltip: 1 katori ≈ 150 ml; 1 cup = 240 ml ≈ 1½ katori; 1 tbsp = 15 ml = 3 tsp; 1 tsp = 5 ml. Grams and counts stay as they are ("2 medium onions", "200 g paneer"). Show the Indian unit first and the original in muted text: "1½ katori (1 cup)". Round to friendly fractions (¼, ½, ¾). Scaling multiplies `qty` and `qtyMax`. A vague item without a number is not scaled; it keeps its range note.

## 9. Cost and abuse controls (from Phase 2 onwards)

- Per-request token ceiling and estimated-cost guard (refuse above $0.15 per new recipe).
- Daily spend cap `DAILY_SPEND_CAP_USD` (default 1.00) and total app cap `TOTAL_SPEND_CAP_USD` (default 15.00, leaving headroom out of $20), tracked in Redis from logged costs. **VERIFY:** OpenRouter's key-info endpoint (`GET /api/v1/key`) for live usage and limit; show it on `/admin/costs`.
- Rate limit per IP: 10 new extractions per hour, 30 Ask questions per hour. Cache hits are never limited.
- Ask is throttled before extraction when spend nears the cap.
- Retry once with backoff on 429/5xx; then the fallback model; then an honest error.

## 10. Failure table (also feeds the write-up)

| Failure | Likelihood | What the cook sees | Handling |
|---|---|---|---|
| Instagram blocks the fetch, or the reel is private | High | "Instagram didn't let us read this Reel." | Embed-page attempt → caption-only recipe if the caption is complete → otherwise an honest message pointing to YouTube. Never hang |
| Music-only reel, text overlays | High | Amounts may be missing | Gemini reads on-screen text from frames; gaps → estimated tags and a completeness note |
| Hindi / Hinglish / regional narration | High | Nothing different | Model normalises to English with native names; one Hindi video in the test set |
| Vague amounts (andaaz) | Very high | "about 1 to 2 tsp · estimated" | `vague` provenance plus a range; never silently precise |
| Not a recipe | Medium | "This doesn't look like a recipe video." | Text gate before the video call; the main call also checks |
| Recipe not in the video ("link in bio") | Medium | Partial recipe plus a completeness note | `recipe_not_in_video` flag; cook with what was found |
| Several recipes in one video | Medium | "This video has 3 recipes. Showing: Green chutney" | Extract the first; list the others (v1) |
| Long video | Medium | Progress, then the recipe; over 25 min refused | Duration guard and cost estimate before the call |
| Step timestamps off | Medium | Clip shows a neighbouring moment | Pad clips ±2 s; "show full video" one tap away; measured in eval |
| Hallucinated ingredient or amount | Medium | Wrong amount | Text-first grounding, provenance, the eval hallucination count, and the clip to verify |
| Model outage or rate limit | Low | Short wait, then an honest error | Retry → fallback model → error with retry |
| Budget abuse on a public link | Medium | Budget message; cached recipes still work | IP rate limit, daily and total caps, cache first |
| Downloader breaks when a platform changes | Ongoing | Fallback offered | Source-adapter interface, so one platform breaking never takes down the other |

## 11. Client details that matter

- **YouTube clip loop:** IFrame Player API, `playsinline`, muted autoplay. Use `loadVideoById({ videoId, startSeconds, endSeconds })` and re-seek on end to loop. Works for Shorts by ID. Pad ±2 s.
- **Instagram video (if fetched):** cache the mp4 short-term and play it in `<video muted playsinline>` with a `timeupdate` loop over the range. CDN URLs expire, so don't store them as permanent.
- **Wake lock:** `navigator.wakeLock.request("screen")`; re-acquire on `visibilitychange`. Show a quiet note if it's unsupported.
- **Timers:** store end timestamps in localStorage so they survive refresh and step changes; Web Audio chime plus `navigator.vibrate`.
- **Progress:** localStorage keyed by recipe ID (step, ticked prep, timers, mode).
- **Shareable URLs:** `/r/[id]`. Sample recipes are pre-cached and linked from Home.
