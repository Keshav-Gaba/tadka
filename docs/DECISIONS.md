# Tadka: Decision Log

Key product and technical decisions, with rationale and trade-offs. The raw log kept during the build is in [build-notes/](build-notes/).

## Product

| Decision | Rationale | Trade-off / reversibility |
|---|---|---|
| **Target the new household cook and the inspired home cook (India-first)** | Both depend on video recipes, one to learn and one to explore, and both hit their worst moment at the stove | Students and first-jobbers are close to the new cook; merge if interviews show the same behaviour |
| **Position as a stove-side guide, not an extractor** | Extraction is commoditised (ReciMe, Honeydew, Pestle, Snagbite) and step sync exists (Sous, Cheftory). Doneness cues and mid-cook help are unserved | The core bet; not reversible without repositioning |
| **Three screens (Recipe, Get ready, Cook) covering the four core problems** | Highest-scoring ideas are the ones no competitor offers; extraction included as foundation; timers added at near-zero cost | Reversible |
| **Link-only input** | The product promise is "paste a link, cook"; uploads and pasted text add UI and edge cases without serving the core problems | Upload and paste are candidates for later |
| **YouTube only** | From a server, Instagram video was reachable for 1 reel in 5. Caption-only recipes lose clips and checkpoints, the core of the product | URL parser still recognises Instagram; returns an honest "not supported yet" |
| **"Estimated" tag only, no per-amount source labels** | Source is stored for every amount, but labels on every line add noise for beginners. The tag appears exactly where it matters | Reversible |
| **Pre-written fixes carry the load; Ask covers the long tail** | Fixes come from the same single extraction call, cost nothing at the stove and work on a weak connection. Without Ask, a free tool (YouTube Ask) wins on "no one to ask" | Ask limited to 20 questions per recipe in the demo |
| **Safety lines from fixed rules, never the model** | A confident wrong line about chicken or a pressure cooker breaks trust at the worst moment | Not reversible by design |
| **Photo check inside Ask, not a separate feature** | One surface, checkpoint already in context. Answers limited to "Looks on track", "Not there yet", "Can't tell"; never "done" or "safe" for meat, egg or pressure-cooker food | Beta; to be validated on real pans |
| **Voice control and read-aloud deferred** | Partial iPhone support, noisy kitchens, difficult Hinglish recognition, and 3 competitors already offer it | Android Chrome first, next week |

## Experience

| Decision | Rationale |
|---|---|
| **One primary action per screen** ("Let's cook", or "Continue · Step N" on return) | Fewer decisions before the stove |
| **Coaching depth as one setting** ("New to cooking" / "I cook often"), collapsed once chosen | One product serves both personas |
| **"Fix a problem" as a button** opening "What's going wrong?" | Reads as an action, not a sentence |
| **Multi-dish videos as "Also in this video" chips** | A tap makes that dish, instead of a passive notice |
| **Completeness note only when it changes an action** (recipe on a blog, unlisted ingredient) | Missing amounts are already flagged on each line |
| **Unknown recipe links simply make the recipe** | A shared or lost link always works (~30 s once) |
| **Screen kept awake** on processing, prep and cook; Wake Lock plus a looping-video fallback on iOS | On iPhone, Wake Lock was granted and the screen still dimmed; both mechanisms run together there |

## AI pipeline

| Decision | Rationale | Trade-off |
|---|---|---|
| **Text check first, then exactly one video call** | Description and metadata reject non-recipes before video spend and win on written amounts. Clips, checkpoints and "Show me" need timestamps and visuals only the video holds | Every accepted recipe pays for one video pass |
| **Gemini via OpenRouter, not Cloudflare's free tier** | Gemini reads a YouTube URL's audio and video natively, so no download or transcription step. Cloudflare Workers AI (Whisper) kept as a fallback for transcription | Paid per call; bounded by spend guards |
| **Model: Gemini 3.5 Flash-Lite by default** | All four models tested got amounts right; checkpoint quality decided it. The cheaper 3.1 Flash-Lite wrote circular checkpoints ("spices are roasted and aromatic") even with a stricter prompt; 3.5 Flash-Lite wrote concrete ones | One constant to change |
| **Videos over 3 minutes routed to Gemini 3.8 Flash** | On a 9-min video, 88–100% of clips within 3 s vs 25–80% for Flash-Lite; Flash-Lite managed 38% on a 3-min video. Scored on draft ground truth, so thin evidence | ~2× cost on long videos (≈ $0.06 vs ≈ $0.03 for 9 min) |
| **Timestamps as "M:SS" text, converted in code** | Asked for seconds, the model wrote 8:08 as 808 | None |
| **Streamed extraction with real progress stages** | Progress moves when each part of the recipe actually arrives; a timer-based fake would mislead | None |
| **Hard time budget** | Minimal reasoning, 16k output cap, retry on Flash-Lite at 90 s, designed error at 150 s, client gives up at 170 s | Rare long videos may fail fast rather than finish slowly |

## Infrastructure and cost

| Decision | Rationale | Trade-off |
|---|---|---|
| **Demo-scale storage: in-memory cache, bundled samples, no database** | Built for a panel demo, not production; fewer moving parts | A cold start forgets non-sample recipes; a repeat link may be paid twice. Production answer: a shared store (e.g. Redis), a one-file change |
| **Finished recipe travels to the device with the result** | Phones reached a different server instance than the one that made the recipe | A recipe opened on another device is made again (~30 s, ~$0.03) |
| **Ask receives the recipe context from the client** | Same instance problem; no new service needed | A client could send a fake recipe, affecting only its own answer; spend caps still apply |
| **Spend guards** | Refuse videos over 25 min or with an estimated cost over $0.15; caps of $1 per day and $15 in total; 20 Ask questions per recipe | Caps are tracked per server instance at demo scale; a shared store fixes this |
| **Credit-spending test routes run only locally** | A public route that calls the model is an open wallet | None |
| **US region (iad1)** | Latency is dominated by the model call (7–19 s), and the model endpoints are US-based | One setting to change |
