# Decisions log

One entry per real decision. D-01 to D-08 were made during product discovery, before the build. Add new ones from D-09 onwards. Format: **context → decision → why → alternatives → reversible?**

### D-01 Target users: New household cook + Inspired home cook (India-first)
Context: 6 personas from desk research and interviews; Weekday Family Cook chosen, then split into 4 sub-personas. → Decision: build for the New household cook and the Inspired home cook. → Why: both depend on video recipes (one to learn, one to explore) and share the same worst moment, at the stove. → Alternatives: Survival Cook (students and bachelors; close to the New household cook, to merge if interviews confirm), Reel Hoarder (a behaviour, not a person). → Reversible: yes.

### D-02 Build for the stove, not for extraction
Context: video-to-recipe extraction is commoditised (ReciMe, Honeydew, Pestle, Snagbite), and step-to-video sync exists (Sous, Cheftory). → Decision: the product is a guided cook mode on the source video; extraction is the foundation, not the pitch. → Why: the top pains P6 (no checkpoints, 19/20) and P10 (no one to ask, 18/20) are unsolved by anyone we found. → Alternatives: a better extractor; a recipe library. → Reversible: no; this is the bet.

### D-03 Scope: 4 pillars (Trust it, Fit it, Cook it, Fix it) on 3 screens
Context: 23 ideas scored on impact 30%, reach 10%, differentiation 20%, feasibility 25%, cost 15%; cut line 75/100. → Decision: S1, S2, S3 (completeness only), S4, S5, S7, S9, S11, S14, S15 (with S16 safety inside), S19, S20; S17 photo check optional and last. → Why: the top 4 scorers are things no competitor offers; S1 is in because everything depends on it; timers ride along at near-zero cost. → Reversible: yes.

### D-04 Only an "estimated" tag, no per-amount source badges
Context: we can know whether each amount was said, shown, written or guessed. → Decision: store provenance for every amount, but show only an "estimated" tag on guessed or vague ones. → Why: badges on every amount add noise for a beginner; the tag keeps us honest exactly where it matters. → Reversible: yes.

### D-05 Pre-written fixes carry the load; live Ask covers the long tail
→ Decision: generate 2 or 3 likely fixes per step in the one extraction call; Ask is the only live call while cooking. → Why: fixes cost nothing extra at the stove and work on a weak connection; without Ask, a free tool (YouTube Ask, which speaks Hindi) beats us on P10. If budget runs short, Ask is throttled first. → Reversible: yes.

### D-06 Voice control and read-aloud wait for next week
→ Why: partial iPhone Safari support, loud kitchens, hard Hinglish recognition, and 3 competitors already have it; the looping clip and big targets remove most of the need. → Next: Chrome on Android first.

### D-07 Safety lines come from fixed rules, never the model
→ Why: a wrong confident line about chicken or a pressure cooker breaks trust at the worst moment. The photo check never says "safe to eat". → Reversible: no.

### D-08 Read the video once, even when the text has the recipe
Context: the original plan was "cheapest sources first; frames only if needed". → Decision: text (description or caption) is read first and wins on amounts, a cheap text gate refuses non-recipes before any video spend, and every accepted recipe gets exactly one video call. → Why: the core features (step clips, checkpoints from what the video shows, "Show me") need timestamps and visual cues that only the video holds. YouTube transcripts are often blocked from cloud servers, and Gemini hears the audio from the URL anyway. → Cost check: measured in Phase 0 and Phase 9 (target median < $0.02). → Reversible: yes; a text-only path exists for caption-only Instagram.

### D-09 Link-only input; YouTube is the guaranteed path (Keshav, 13 Dec 2026)
→ Decision: the only input is a YouTube or Instagram Reel link: no file upload, no pasted text. If the server can't read Instagram reliably (Phase 0 spike), v1 is YouTube-first, and Instagram links get an honest message. → Why: the product is "paste a link, cook"; extra inputs add UI and edge cases without helping the core pains, and YouTube is readable directly by the model. → Alternatives: upload or paste fallbacks; a paid scraper API for Instagram. → Reversible: yes; both alternatives go in "another week".

### D-10 Keep the screen on with Wake Lock, falling back to a tiny looping video (13 Dec 2026)
Context: Spike 3 on Keshav's iPhone (Chrome for iOS 159, iOS 26.5): `navigator.wakeLock` exists but `request("screen")` throws NotAllowedError, so the screen dimmed mid-cook. The NoSleep.js library uses Wake Lock whenever the API exists and never falls back when it is refused. → Decision: our own `useKeepAwake` hook tries Wake Lock, then plays a 1 px looping video (media file from `nosleep.js`, MIT, the only part we import), and retries on every `click`/`touchend` (on touch screens `pointerdown` is not a user gesture). → Why: the screen staying on is a core promise of Cook mode (P3). → Alternatives: NoSleep.js as-is (fails in this exact case); a "keep screen on" instruction to the user (poor). → Reversible: yes. Open question: an unmuted silent video can pause the cook's music app; `?nosleep=muted` on /lab/clip tests whether a muted one also works.
Update 14 Dec: on retest Chrome for iOS *granted* the lock (after a tap) and still dimmed. So on iOS the hook now runs both mechanisms at once (strategy "both"), and the lab shows each one's live state. Retest (14 Dec 12:28): no dimming for 2+ minutes, and recovery after unlock works.

### D-11 Extraction model: gemini-3.5-flash-lite; timestamps as "M:SS" strings (14 Dec 2026)
Context: Spike 1, 13 runs, 2 videos (60 s Short, 8:53 Hinglish video), 4 models (`docs/spikes.md`). → Decision: default `google/gemini-3.5-flash-lite` with fallbacks 3.8-flash, then 3.1-flash-lite. The model returns every video position as a `"M:SS"` string and code converts it to seconds. → Why: all models got amounts right; checkpoints, the core of the product, were tautological on 3.1-flash-lite even after a stricter prompt, concrete on 3.5-flash-lite, and best on 3.8-flash at 2.6x the price. Measured cost: $0.008 per Short, $0.025 per 9-min video. Asked for seconds, flash-lite wrote 8:08 as 808. → Alternatives: 3.1-flash-lite as in architecture.md (cheapest, weak checkpoints); 3.8-flash (best, $0.065 per long video, misses the p90 target); a two-call split, cheap video extraction plus a stronger text call for checkpoints (loses visual grounding). → Reversible: yes, one constant in `src/lib/ai/models.ts`. Re-check after the Phase 9 eval, especially clip sync.

### D-12 Lab routes that spend credit run only locally (13 Dec 2026)
→ Decision: `/api/lab/youtube` returns 404 when `process.env.VERCEL` is set. → Why: a public URL that calls the model is an open wallet before the Phase 2 caps exist. → Alternatives: a token header (more moving parts for a throwaway route). → Reversible: yes; the route is deleted when the Phase 2 pipeline lands.

### D-13 Stay in Vercel's iad1 region (control room, 14 Dec 2026)
→ Decision: functions stay in iad1 (Washington DC), not Mumbai. → Why: the model call dominates latency (7 to 19 s measured) and OpenRouter/Google endpoints are US-based; the Instagram embed fetch was verified from iad1 in Spike 2, and a region change would need re-verifying. → Reversible: yes, one setting.

### D-14 Demo scope: in-memory cache, no Redis, no rate limits, no admin page (Keshav, 14 Dec 2026)
Context: architecture.md planned Upstash Redis for the cache, cost log and per-IP limits, plus `/admin/costs`. → Decision: this is a demo for the panel, not production. Recipes are cached in server memory per instance, the 3 sample recipes are bundled as JSON (always instant, $0), and cost is logged as one `[cost]` line per request in Vercel runtime logs. Kept: the per-recipe guard (over 25 min refused; estimated cost over $0.15 refused) and the daily/total caps, now per instance. → Why: fewer moving parts; the budget risk is a handful of panel links. → Cost: a cold start forgets non-sample recipes, so a repeat link may be paid for twice. → Alternatives: Upstash via the Vercel Marketplace (the "production" answer, in the write-up). → Reversible: yes; `src/lib/store.ts` is the only file to change.

### D-15 Stream the main call to show real progress (14 Dec 2026)
→ Decision: the extraction call streams; the Processing screen moves to "Writing down ingredients" and "Writing steps and checkpoints" when those JSON keys actually arrive. → Why: product-spec asks for honest staged progress, and a timer-based fake would lie. → Reversible: yes.

### D-16 Scope cuts for build budget (Keshav, 14 Dec 2026)
→ Decision: Instagram is caption-only; the S17 photo check moves to "next week"; the eval is 6 videos, not 10+; build phases 4 to 11 are merged into 4 Fit it + Ask, 5 Hard inputs, 6 Hardening + polish, 7 Eval, 8 Submission. → Why: limited credits and time; the panel judges reliability on an unseen video, not feature count. → Alternatives: full plan. → Reversible: yes.

### D-17 Model routing by video length (Keshav, 14 Dec 2026)
→ Decision: videos over 180 s use `google/gemini-3.8-flash`; 180 s or less use `gemini-3.5-flash-lite`. Fallbacks swap to the other model. → Why: the rule was "lite only if its clip sync is at least 80% within 3 s on Shorts". Measured (draft ground truth, `npm run eval:score`): lite on the 60 s poha Short 100% (both prompts); on the 8:53 video 25% (v2) and 80% (v3); on the 3:10 video 38%; 3.8-flash 88 to 100%. Only one Short was scored, so this is thin evidence, to re-check in the Phase 7 eval. Cost: lite $0.008 (Short) to $0.030 (8:53); 3.8-flash about 2.6x that. → Alternatives: 3.8-flash for everything. → Reversible: yes, `extractModelFor()` in `src/lib/ai/models.ts`.

### D-18 YouTube only (Keshav, 14 Dec 2026)
Context: Spike 2 read video from 1 of 5 reels on a server; the rest were caption-only. → Decision: drop Instagram. An Instagram link shows "We only support YouTube links for now." with a sample-recipe action; spike route removed; copy says YouTube only. → Why: caption-only recipes lose clips and checkpoints, which are the core of the product; a half-product on one platform is worse than an honest message. → Alternatives: caption-only Instagram (D-16), pasted text. → Reversible: yes, the URL parser still recognises Instagram links.

### D-19 Photo check folded into Ask (14 Dec 2026)
→ Decision: instead of a separate `/api/photo-check`, AskSheet has a camera button; the photo goes to `/api/ask` with the question. The model compares it with this step's checkpoint and answers "Looks on track", "Not there yet" or "Can't tell from this photo", plus one line. Client resizes to max 1024 px JPEG; photos are not stored. Never says meat, egg or pressure-cooker food is done or safe; points to the safety line. → Why: one route, one sheet, no new surface; the checkpoint is already in context. → Alternatives: separate route (architecture.md section 6), next-week. → Reversible: yes.

<!-- Next: D-20 onwards -->

## D-20: Reasoning off, hard time budget on extraction (P0 stall)
- **Context:** A new 6-min video sat on the last stage for 400+ s on a phone. Not reproducible: 35 s locally, 29 s live. So an intermittent tail (slow or stuck model call, or a quiet connection), and the old policy could stack up to 4 x 200 s attempts.
- **Decision:** Every extraction call sends `reasoning.effort = minimal` and `max_tokens = 16000`. Main call aborts at 90 s, then one retry on gemini-3.5-flash-lite; the whole run ends by 150 s with a designed `too_slow` error and Try again. The client gives up at 170 s. Last stage over 20 s reads "Almost there: double-checking amounts". Retries never move the progress list backwards.
- **Measured (cookie video, 6:00):** 3.8-flash default 35 s, 823 reasoning tokens; `low` 25 s; `minimal` 22.7 s, 0 reasoning tokens, $0.018. Lite `low` 15.9 s. 3.8-flash stays the model for videos over 180 s (D-17); the 60 s target is met without rerouting or widening clip padding.
- **Alternatives:** Route everything to lite (faster, weaker clip sync on long videos); not needed.
- **Reversible:** Yes, constants in `src/lib/pipeline/run.ts`.

## D-21: The finished recipe travels in the done event and lives in sessionStorage (P0, 14 Dec 2026)
- **Context:** On a phone the stream finished but the recipe page hung. The store is per-instance memory (D-13); the page request could land on an instance that never saw the recipe. Desktop worked because it hit the same warm instance.
- **Decision:** The `done` event carries the full Zod-validated Recipe (12 KB for a 3.5-min video; samples send none). The client validates it again, saves it to `sessionStorage` (`tadka:recipe:<id>`) before navigating. `/r/[id]`, prep, cook and done use the server copy or bundled sample when there is one, else this tab's copy, else a designed state: "This recipe isn't on this device yet." with Make it again (re-runs the link kept in the id) and See a sample recipe. Removed the speculative 4 s hard-navigation fallback; kept the resume-after-background re-ask.
- **Why:** No new service. Correct on every instance. Never an endless spinner.
- **Cost:** A recipe opened on another device or tab (shared link) must be made again (about 30 s, about $0.03) until a real shared store exists.
- **Alternatives:** Upstash via the Marketplace (the production answer, same one-file swap in `store.ts`).
- **Reversible:** Yes.

## D-22: UX simplification after Keshav's review (14 Dec 2026)
- **Context:** Review of the live app found too many decisions and too much text before the stove.
- **Decision:** (1) Multi-recipe videos: "Also in this video" chips replace the banner; a tap runs the pipeline with `dish`, and the ID gets a dish suffix (`youtube:ID.paneer-lababdar`, slug `yt-ID.paneer-lababdar`) so cache, sessionStorage and /r/ links stay separate; extract prompt v4 rule 11. (2) Completeness note hides missing_amount and unclear_audio (the per-row "estimated" tag covers them, D-04) and the code-side "didn't give N amounts" item is gone. (3) One experience picker ("Your cooking experience"), collapsed to a line once chosen, removed from Prep. (4) One CTA: "Let's cook", or "Continue · Step N". (5) "Fix a problem" / "What's going wrong?". (6) An unknown /r/ID with a video ID redirects to /new instead of a dead-end state (supersedes the D-21 "not on this device" screen).
- **Why:** Fewer decisions before the stove; a shared or lost link just works (about 30 s once).
- **Alternatives:** Keep the banner and the second CTA; rejected as noise.
- **Reversible:** Yes.

## D-23: Ask gets the recipe from the client (14 Dec 2026)
- **Context:** /api/ask looked the recipe up in per-instance memory (D-13); on Vercel it often missed, so Ask said "We couldn't find this recipe."
- **Decision:** The client sends a slimmed context (title, servings, ingredients, previous/current/next step, checkpoint, timer, safety lines) with each question. The server validates it with Zod (field caps keep it near 30 KB) and builds the prompt from it. No store read.
- **Why:** Works on any instance, same fix as D-21, no new service.
- **Alternatives:** A shared store (Upstash), the production answer.
- **Reversible:** Yes. Trade-off: a client could send a fake recipe, which only affects its own answer; spend caps still apply.
