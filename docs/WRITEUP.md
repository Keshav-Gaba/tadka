# Tadka: Write-up

**Live:** https://tadka-swart.vercel.app · [Product rationale](PRODUCT_THINKING.md) · [Test set](TEST_RESULTS.md) · [Decision log](DECISIONS.md)

**Summary.** Tadka turns a YouTube recipe link into a stove-side cook mode: one step per screen with its own looping clip, a checkpoint for what "on track" looks like, a timer, safety lines, pre-written fixes and a step-aware Ask. Target users are new and inspired Indian home cooks. Basis: desk research, 9 user interviews, 9 competing products.

## Key decisions

| Decision | Rationale |
|---|---|
| **Stove-side guide, not an extractor** | Extraction is commoditised. The four top-scoring problems all occur mid-cook: no doneness cues, no one to ask, losing the place in the video, vague amounts |
| **Checkpoint on every step** | Look, smell or sound cue plus a realistic gas-stove time, beside the clip of that moment |
| **No invented amounts** | Unstated amounts tagged "estimated"; katori and spoon units; servings scale |
| **Safety from fixed rules, not the model** | A confident wrong line on chicken or a pressure cooker breaks trust at the worst moment |
| **Text check, then one video pass** | Description rejects non-recipes in ~2 s at no video cost. Gemini then watches the YouTube URL once; code handles timestamps and units. Gemini via OpenRouter over Cloudflare's free tier, because it reads audio and video natively |
| **Route by length** | ≤3 min: 3.5 Flash-Lite. Longer: 3.8 Flash, which placed 88–100% of clips within 3 s on a 9-min video vs 25–80% for Flash-Lite |
| **YouTube only** | From a server, Instagram video was reachable for 1 reel in 5. Without video there are no clips or checkpoints |

## Out of scope

**Voice** (weak on iPhone and in noisy kitchens; competitors have it) · **Kitchen profile** (multiplies checkpoint error; gas stove assumed) · **Accounts, saved versions, comparison, grocery** (away from the stove) · **Instagram, live camera**

## Failure modes and handling

| Failure | Handling |
|---|---|
| Not a recipe | Rejected in ~2 s, before video cost |
| Private, deleted, 25+ min, Instagram | Clear message with a next action |
| Vague amounts; recipe on a blog | "Estimated" tags; "Before you start" note |
| Several dishes in one video | First dish made; "Also in this video" chips for the rest |
| Slow model | Flash-Lite retry at 90 s; designed error at 150 s |
| Wrong checkpoint or clip | Checkpoint sits under its clip for comparison; Ask accepts a pan photo. Prompt rule: never call meat or egg "done" |
| AI hallucination | 8:08 read as "808" (now parsed in code); description links read as dishes (prompt rule) |
| Runaway spend | Refuses estimates over $0.15; $1/day and $15 total caps; 20 Ask questions per recipe |

## Cost per recipe (measured, routed models)

**≈ $0.01** for a Short · **$0.01–0.03** for 3–6 min · **≈ $0.06** for 9 min · **$0** cached repeat · **$0.0004** per Ask. At a typical $0.03, the $20 budget covers ~650 recipes. Total build spend: ~$0.50.

## Next week, ranked by risk retired

1. **Instrument completion rate:** proves or disproves the core bet.
2. **Human-verified eval on 20 new videos, run on every prompt change:** retires checkpoint-accuracy risk.
3. **Shared cache store:** repeats always $0; spend caps hold across servers.
4. **Instagram via share target and a scraper API:** closes the largest coverage gap.

Then: voice on Android Chrome, photo check out of beta, nutrition per serving for Circle Health.

**Testing:** 10 of 10 videos pass on iPhone, after two defects found in testing were fixed ([details](TEST_RESULTS.md)).
