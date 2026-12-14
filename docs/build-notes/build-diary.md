# Build log

Tools: Claude Code (terminal) for the build; Claude (claude.ai project) for research, product decisions and steering the build; OpenRouter (Gemini) inside the app; Vercel and Upstash for hosting. Fill in versions and anything else used.

Time before the build (research, personas, journeys, prioritisation, MVP scope): ~___ h.

| Date | Phase | What got done | Time | AI moment (saved time / led astray) |
|---|---|---|---|---|
| 13–14 Dec 2026 | 0 | Repo, private GitHub, Next.js 16.5 + Tailwind 4 + shadcn/ui, design tokens (light/dark), Home with LinkInput, Vercel deploy. Spike 1 (YouTube → Gemini via OpenRouter: 14 runs, 4 models), Spike 2 (Instagram from Vercel: captions 5/5, video 1/5), Spike 3 (clip loop and wake lock on iPhone, 3 rounds). `/api/health`. Docs: spikes, D-10 to D-12, costs | ~5 h (Claude Code, plus Keshav on phone tests and Vercel setup) | **Saved time:** the first phone screenshot caught primary buttons rendering dark text on orange (a class-merge clash between a custom font size and a colour); found and fixed in minutes. **Would have led us astray:** asked for timestamps in seconds, the cheap models wrote 8:08 as 808. Every Short looked perfect; only the 9-minute test video exposed it. Without a long video in the spike, every clip on long recipes would have been wrong. **Human caught it:** the iPhone test showed wake lock "granted" yet the screen dimmed; no automated test could have seen that |

### Phase 0 notes worth keeping
- **The timestamp story (write-up candidate).** Asked for seconds, `gemini-3.1-flash-lite` wrote 8:08 as the number 808; `gemini-3.8-flash` wrote true seconds. On 60 s Shorts the two readings agree, so the bug was invisible on the easy test case. Fix: ask for `"M:SS"` strings and convert in code (D-11). Lesson: always include one long video in any timestamp test.
- **Picking the model on the product's core, not on validity.** All models returned valid JSON with the right amounts. The difference was the checkpoints, the core promise. The doc's default model wrote "Spices are roasted and aromatic" even after a stricter prompt; one tier up wrote "Spices darken a shade, crackle, and smell nutty" for +$0.008 per long video (D-11).
- **Phone reality beats emulators.** Headless Chrome is bot-gated by YouTube; Chrome for iOS refused the wake lock, then granted it and dimmed anyway. Three rounds of Keshav's phone tests drove the `useKeepAwake` design (D-10).
- **Secrets discipline paid off.** The key first landed in `.env.local` split across two lines (copied from the PDF). A shape check that prints only booleans and length found it without anyone seeing the key; the transcript stays clean.
- **Vercel snag.** CLI deploys were blocked once Vercel began checking that the commit author (GitHub `Keshav-Gaba`) is allowed to deploy; fixed by linking GitHub to the Vercel account and granting the Vercel GitHub app access to the repo.

## The AI moment for the write-up
_(Pick the best one at the end. Make it specific: what was asked, what the AI did, what it cost or saved, and what you changed in how you work because of it.)_

## 14 Dec 2026 — Phase 1 (partial) and Phase 2 (~4 h)
- Phase 1: drafted ground truth for 10 videos (`eval/ground-truth/`) and a tick-box review sheet (`docs/ground-truth-review.md`); `eval/score.ts` scores recipes for recall, untagged invented amounts, tag coverage, step coverage and clip sync. The baseline on Phase 0 fixtures is in `docs/test-set.md`. Ground truth is still DRAFT until Keshav reviews it.
- Phase 2: YouTube pipeline end to end: Data API metadata (oEmbed fallback), guards, text gate, one streamed video call with prompt v3, post-processing in code (M:SS to seconds, clip padding, forced "vague", fixed safety rules, katori units), streaming NDJSON `POST /api/recipes`, `/new` Processing screen, `/r/[id]` Recipe screen, 3 bundled samples on Home.
- Measured: v3 lifted ingredient recall to 100% on all 4 scored videos (v2: 88–96%) and estimated-tag coverage to complete (v2 missed "to taste" items). Clip sync on the 8:53 video is still 38% within 3 s: the main open quality issue.
- Scope change mid-phase (D-14): Keshav cut Upstash, rate limits and the admin page; in-memory cache plus samples is enough for a demo. Redis code written earlier was removed before shipping.
- AI moment: the scorer immediately showed the "est-tag 0/n" pattern on every v2 fixture, which was the "to taste came back as on_screen" bug seen by eye in Phase 0. Writing the scorer first turned a vague worry into a number that the v3 fix then moved to 100%.

## 14 Dec 2026 (session 3): Phase 3 Cook it, lean mode
- Docs: lean-mode rules, D-16 scope cuts, merged phases 4 to 8. D-17: model routing by length (3.8-flash over 180 s, 3.5-flash-lite otherwise) from stored clip-sync scores, no new API spend.
- Built Prep, Cook (StepClip loop, checkpoint with Show me, fixed safety lines, multi-timers that survive refresh, tap-right and swipe, wake lock via useKeepAwake, saved step), FixesSheet, Done, mode toggle effects, one Playwright smoke test.
- Caught in screenshots: the "Not looking right?" label overflowed its half-width button; prep rows showed amounts without ingredient names. Both fixed.
- Not verified: clips on real phones (headless can't load YouTube). Ask is a disabled button until Phase 4.

## 14 Dec 2026 (session 4): Phase 4 Fit it + Ask, lean mode (~1.5 h)
- D-18: dropped Instagram (YouTube only). Instagram links now get "We only support YouTube links for now." with a sample action; spike route removed; build plan renumbered (4 Fit it + Ask, 5 Hard inputs + hardening + polish, 6 Eval, 7 Submission).
- Fit it was mostly built in Phases 2 and 3 (katori, estimated tag popover, completeness notes, swaps, gas-stove note). Grepped first and only added the missing unit tests for scaling (2 to 5 servings, ranges, vague items).
- Ask: `/api/ask` streams from gemini-3.5-flash-lite with a slimmed recipe plus previous, current and next step, the checkpoint, the fixed safety line and the mode. Photo check folded in (D-19): client resizes to 1024 px JPEG, model answers with one of three labels, and is told to refuse doneness calls on meat, egg and pressure-cooker steps.
- AI moment: the first scaling test I wrote expected 7½ katori for 5 cups; the code said 8 and was right (5 cups = 1200 ml = 8 katori). Checking the arithmetic before touching the code saved a wrong "fix".
- Not verified on a real phone: camera capture (headless used a file upload). The phone-check results in the prompt were left as placeholders, so none were fixed this session.

## 2026-12-14: P0 fix, extraction stall on a 6-min video (~1 h)
Reported 400+ s on the last stage on iPhone. Could not reproduce (35 s local, 29 s live), so I fixed the failure mode instead of one cause: minimal reasoning, 16k output cap, 90 s then lite, 150 s hard stop with a designed error, 170 s client watchdog (D-20). Lesson: the stage list can't prove where a stall is; "check" is emitted only after the model returns, so the report and the code disagree and the exact cause is unproven. Live: cookie video 33 s, Short 9 s.

## 2026-12-14: P0 fix #2, phone sat on "Checking amounts and safety notes" (~45 min)
- Hypothesis from the report (split multi-byte chars corrupting the done event) was wrong: the client already decoded with `stream: true`, and the done event is 55 bytes (`id`, `cached`). Proved it by replaying the real captured stream through a slow proxy (1-5 byte writes, 25 ms apart, Hindi and ½ ₹ in meta) in Playwright WebKit iPhone 14 against the old live build: navigated fine in 6.5 s. So the parser was never the cause.
- Evidence it was not just the phone: the recipe for that video was not cached afterwards (my curl came back `cached:false`), and the server's own 150 s error never reached the phone either. Runtime logs only keep 30 min on Hobby, so the original run could not be inspected. Root cause not proven; stated plainly in the report.
- Fixed every plausible phone-side failure: shared parser (`src/lib/pipeline/ndjson.ts`) that surfaces bad lines as a designed error, 5-test unit suite (300 random chunkings, byte-by-byte), stream closed the instant done/error is written (bookkeeping moved to `after()`), `no-transform` header, hard-navigation fallback if the soft `router.replace` stalls for 4 s, and a resume when the page returns from the background (iOS kills a streaming fetch on screen lock; asking again is a cache hit or joins the in-flight run, $0).
- AI moment: the prompt's diagnosis was confident and specific and I checked it before building on it; reproduction took 5 minutes and showed the old code was already correct.

## 2026-12-14: P0 fix #3, the real root cause (~30 min)
- Control room found it; my stream hardening (previous entry) was real but not the cause. The page lookup hit a different serverless instance than the one that ran the pipeline. Lesson: I stopped at "server healthy, client healthy" and never questioned the in-memory store I had documented myself in D-13; reproducing on one warm instance could never show it.
- D-21 fix: full recipe in the done event (12 KB), sessionStorage, designed "isn't on this device yet" state. Verified in WebKit iPhone 14 on a real run (34 s): same tab after a server restart renders overview, prep and cook; a fresh context shows the designed state with a working Make it again link. Cost of the test run: $0.033 (gemini-3.8-flash, 21.8k in, 4.7k out).

## 14 Dec 2026: D-22 UX simplification (about 1 h)
Six review items done in one pass (see D-22). One real call: tapped Paneer Lababdar on the Kadhai sample; $0.059, 35 s, cached under `youtube:nRPmoioNisI.paneer-lababdar`. Finding: that video only cooks Kadhai Paneer, so the sample's "also in this video" list (Lababdar, Tikka, Butter Masala) was wrong, and the model returned Kadhai silently. Added to prompt rule 11: if the picked dish isn't cooked, extract the main one and flag recipe_not_in_video (not re-run, to save credit).

## 14 Dec 2026: final fix batch (about 40 min)
- Ask was failing on the phone with "couldn't find this recipe": the same per-instance store problem as D-21. Client now sends the slimmed recipe (D-23); verified one chip locally, about $0.001.
- Paste no longer starts processing; it fills and validates, and "Make recipe" or Enter starts it. Screen stays awake on Processing and Prep.
- **AI hallucination caught:** the Kadhai Paneer sample listed Paneer Lababdar, Tikka and Butter Masala under "also in this video". The video only cooks Kadhai Paneer; the model had read the description's "Check out these recipes too" links (separate videos) as dishes in this one. I found it by tapping one chip and getting Kadhai back. Sample now has an empty list; prompt rule 11 already guards the live path.
