# Phase 0 spikes: results

Every **VERIFY** item from `architecture.md`, with what was checked and when. Raw model responses are in `fixtures/spike1/`.

## VERIFY items

| Item | Result (checked 13-14 Dec 2026) | Source |
|---|---|---|
| `google/gemini-3.1-flash-lite` ID and price | Exists. $0.25/M in, $1.50/M out, 1M context, accepts video, supports `response_format` | `GET /api/v1/models?input_modalities=video` |
| OpenRouter accepts video | Yes. Chat Completions: `{ type: "video_url", video_url: { url } }`. Responses API: `input_video` | OpenRouter docs, multimodal/videos |
| YouTube URL straight to Gemini | Yes, **only on Google AI Studio** (Vertex needs base64). Provider slug `google-ai-studio`; we pin `provider: { only: ["google-ai-studio"], allow_fallbacks: false }`. Worked on every run | Docs + 13 live runs |
| Frame rate / media resolution options | Not exposed. The only option is `processing: "agentic" \| "static"` on the video part. Not needed: Gemini 3.x already uses ~92 tokens per second of video | Docs |
| Exact cost per request | `usage.cost` (USD) is on every response, with no flag needed. Our logged sum matched OpenRouter's account usage to the cent | Usage-accounting docs; `GET /api/v1/key` |
| Live usage and limit | `GET /api/v1/key` returns `limit`, `usage`, `limit_remaining`. Free to call. Wired into `/api/health` | Live call |
| Structured output | `response_format: { type: "json_schema", strict: true }` with the Zod-generated schema: 13/13 valid on the first try | Live runs |
| Vercel function limits | Not yet re-checked (needed in Phase 2). Lab routes use `maxDuration` 30 s and 300 s | TODO Phase 2 |

## Spike 1: YouTube via OpenRouter

Videos: **Short** = Maryzkitchen, "Moms quick recipe of poha" (`MudGT2vJR9M`, 60 s). **Long** = Chef Ranveer Brar, Kadhai Paneer (`nRPmoioNisI`, 8:53, Hinglish).

| Video | Model | Prompt | Tokens in | Tokens out | Cost $ | Latency s | Valid | Steps |
|---|---|---|---|---|---|---|---|---|
| Short | 2.5-flash-lite | v0 | 18,520 | 2,090 | 0.0031 | 5.6 | yes | 5 |
| Short | 3.1-flash-lite | v0 | 6,019 | 1,855 | 0.0043 | 3.4 | yes | 4 |
| Short | 3.1-flash-lite | v1 | 6,076 | 1,478 | 0.0037 | 3.0 | yes | 3 |
| Short | **3.5-flash-lite** | v2 | 6,317 | 2,323 | **0.0077** | 3.1 | yes | 4 |
| Short | 3.8-flash | v0 | 6,019 | 3,861 | 0.0190 | 4.2 | yes | 5 |
| Long | 2.5-flash-lite | v0 | 157,784 | 4,898 | 0.0212 | 27.2 | yes | 8 |
| Long | 3.1-flash-lite | v0 | 49,056 | 2,898 | 0.0166 | 5.7 | yes | 4 |
| Long | 3.1-flash-lite | v1 | 49,113 | 3,467 | 0.0175 | 4.4 | yes | 6 |
| Long | 3.1-flash-lite | v2 | 49,354 | 3,239 | 0.0172 | 3.1 | yes | 5 |
| Long | **3.5-flash-lite** | v2 | 49,354 | 4,167 | **0.0252** | 4.2 | yes | 6 |
| Long | 3.8-flash | v0 | 49,056 | 6,729 | 0.0620 | 7.5 | yes | 6 |
| Long | 3.8-flash | v2 | 49,354 | 7,393 | 0.0647 | 5.8 | yes | 8 |

Findings:
1. **It works, fast and cheap.** Every run returned schema-valid JSON on the first try, in 3 to 8 s. Gemini 3.x uses ~92 tokens per video second (Gemini 2.5 uses ~296, the old planning figure), so a 9-minute video costs $0.017 to $0.065 depending on the model.
2. **Timestamp bug, caught by the long video.** Asked for seconds, both flash-lite models wrote 8:08 as the number 808, so clips ran past the end of a 533 s video. 3.8-flash wrote true seconds. On a 60 s Short the two readings agree, so Shorts hide the bug. Fix: the schema takes `"M:SS"` strings and code converts them (D-11). After the fix, flash-lite's step starts landed within a few seconds of 3.8-flash's.
3. **Amounts are solid on every model.** On the long video all models pulled the same on-screen amounts (1.5 tbsp coriander seeds, 250 g paneer, and so on), tagged `on_screen`.
4. **Checkpoints are where models differ, and checkpoints are the product.** 3.1-flash-lite writes tautologies ("Spices are roasted and aromatic"), with cueShort copying cue, even after a stricter prompt with good and bad examples. 3.5-flash-lite writes concrete cues ("Spices darken a shade, crackle, and smell nutty") with real time ranges and specific fixes. 3.8-flash is best ("aromatic oil froths lightly around the edges") at 2.6x the price.
5. **Honesty fix in the prompt.** v1 flash-lite claimed it used the "description" and "caption" it was never given. The v2 rule ("list only sources you used") fixed it.
6. **Keshav's own two videos (14 Dec, default model, prompt v2):** N'Oven onion snacks (`6RWfDDn0VYo`, 3:10, English; it's a regular upload, not a Short): $0.0107, 5.9 s, 9 ingredients, 4 steps. Ranveer Brar rawa veg cutlet (`D3JXEo8_LQQ`, 12:44, Hindi): $0.0328, 8.3 s, 24 ingredients, 6 steps. Both valid. Two problems for the Phase 2 prompt and post-processing: (a) "a pinch", "to taste" and "as required" came back as `on_screen` with no number instead of `vague` with a range, so code will force `vague` whenever qty is null; (b) native names came in Devanagari ("cumin seeds (जीरा)") instead of transliteration ("jeera").
7. **Open: clip accuracy.** 3.5-flash-lite's first clip (0:09 to 0:13) looks wrong, since the roasting is around 2:24 to 2:56 per 3.8-flash. This can't be judged without ground truth: Phase 1, scored in Phase 9.

**Recommended default: `google/gemini-3.5-flash-lite`** (D-11). About $0.008 per Short and $0.025 per 9-minute video. Fallback order: 3.8-flash, then 3.1-flash-lite. Revisit with the Phase 9 scores, especially clip sync.

## Spike 2: Instagram from Vercel (approach A, embed page)

Route: `GET /api/lab/instagram?url=` (deployed, Vercel region `iad1`). 5 public food reels chosen by Keshav, run on 14 Dec. Raw results: `fixtures/spike2/`.

| Reel | Creator | Embed HTTP | Login wall | Caption | Lines with amounts | Video URL in page |
|---|---|---|---|---|---|---|
| `Dc-gqR8B-G2` | culinarychaser | 200 (348 ms) | no | 1,099 chars | 22 | no |
| `DaxguT_BY8s` | cookingdiaryathome | 200 (287 ms) | no | 715 chars | 11 | no |
| `DfUnq4vCO9D` | feastlyfit | 200 (237 ms) | no | 1,614 chars | 13 | **yes**: mp4 (11.5 MB) fetched from Vercel, HTTP 206 |
| `DS2ESuHDACk` | fit.khurana | 200 (327 ms) | no | 1,339 chars | 13 | no |
| `DfUcs4ropLp` | salonikukreja | 200 (295 ms) | no | 1,793 chars | 14 | no |

- **Captions: 5/5. Video: 1/5.** Checked by hand, not just by the parser: the 4 pages mark `is_video: true` and contain no mp4 URL anywhere, so Instagram withholds the file rather than our parser missing it.
- All 5 captions hold an ingredient list with amounts. 2 of 5 also have a clear method section. None say "link in bio". In production the text gate decides `textHasFullRecipe` per reel.
- **Approach C (yt-dlp, from Keshav's home IP, no cookies): 0/5**, "login required". Caveat: the system Python 3.9 limits it to yt-dlp 2025.10.14. Using a personal Instagram login (cookies) was not tried: terms-of-service and account risk.
- Approach B (scraper API) not started, as the plan says.

**Decision rule applied:** A gets captions but not video (1/5 is below the 3/5 bar), so **Instagram ships as caption-only** ("no clips") for reels whose caption holds a full recipe, and every other reel gets the honest message. Open question for the control room: also use the video for the occasional reel whose embed exposes it (1 in 5 here)?

## Spike 3: clip loop and wake lock on phones (`/lab/clip`)

| Run | Device / browser | Inline, muted | Loop | Screen stays on | After unlock |
|---|---|---|---|---|---|
| 1 | iPhone, Chrome for iOS 159 (iOS 26.5) | Yes | Yes (count rises every 12 s) | **No**: wake lock threw NotAllowedError | **Hung on "buffering"**; Replay did nothing |
| 2 | same, after fixes | Yes | Yes | **No**: wake lock *granted* after a tap, screen still dimmed | **Fixed**: restarts the clip |
| 3 | same, lock + video together (D-10 update), 14 Dec 12:28 | Yes | Yes (8 loops) | **Yes**: 2+ min untouched, no dimming. Lock "held" and video trick "playing" after one tap | **Yes**: lock re-acquired after unlock, clip recovered by itself (Recoveries: 1) |

**Verdict: pass on iPhone Chrome (iOS 26.5)**, the hardest case we have. The panel showed a stale "video refused" note from before the first tap (fixed: notes now clear once a retry succeeds). Not yet tested: Safari on iPhone and Chrome on Android; those go in Phase 3's acceptance checks (cook on a phone). We don't know which mechanism did the work, since both ran; on iOS we keep both on.

Fixes made: reload the range (`loadVideoById`) on visibility, on Replay and on a 3 s buffering stall; the `useKeepAwake` hook (wake lock plus a looping-video fallback, retried on every `click`/`touchend`; on iOS both run together). Also learned: headless and automated Chrome is bot-gated by YouTube, so phone checks can't be automated.
