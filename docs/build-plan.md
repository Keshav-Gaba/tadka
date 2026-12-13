# Build plan

Work one phase at a time. Every phase ends **committed, pushed, deployed and reported**. Hour figures are rough guides, not limits. If a phase runs past twice its estimate, stop and report.

## Status report format (print this at the end of every phase, then stop)

```
=== STATUS REPORT · Phase <N>: <name> · <date, time IST> ===
Live URL: <url>                     Repo: <url>  Commits this phase: <n> (last: <hash> <subject>)
Done:
- ...
Acceptance checks:
- [x] ...   - [ ] ... (why not)
Decisions logged (DECISIONS.md): D-xx <title>, ...
Deviations from the docs: <none | what and why>
Measured cost: this phase $<x.xx> · total $<x.xx> · per recipe <path: $x.xxx, ...>
Screenshots: docs/screenshots/phase-<N>/ (<list>)
AI moment worth noting (BUILD_LOG): <one line or "none">
Questions for control room:
1. ...
Proposed next: Phase <N+1>, <first 3 tasks>
Reminder to Keshav: run /export ai-logs/<date>-phase-<N>.md
===
```

---

## Phase 0: Foundation and spikes (≈3 h)

Goal: a deployed skeleton, plus answers to the three questions that could sink the build.

Tasks
1. Scaffold Next.js (latest stable, App Router, TS strict, Tailwind, ESLint), shadcn/ui, Vitest and Playwright. Add `.env.example`, `.gitignore` and `scripts/check-secrets.sh` (all provided in the kit; check them). Fill in the Commands section of CLAUDE.md.
2. Put the design-system tokens and fonts into the theme now, so every later screen starts on-system. Make a minimal Home with the real `LinkInput` styling.
3. Deploy to Vercel. Keshav does `vercel login` and links the project; you guide him. Set `OPENROUTER_API_KEY` in Vercel (Keshav pastes it; you never see it).
4. **Spike 1: YouTube via OpenRouter.** One server route that sends a YouTube URL to Gemini on Google AI Studio and gets back JSON in the Recipe schema (a rough prompt is fine). Run it on 2 videos (one Short, one 8 to 12 minute video). Record tokens, cost, latency and quality. Try flash-lite and one stronger Flash model on the same 2 videos. Check the VERIFY items in `architecture.md` section 2. Save raw responses to `fixtures/`.
5. **Spike 2: Instagram from Vercel (timebox 2 h).** Run approach A from `architecture.md` section 5 from a deployed function against 5 public food reels. Record what came back (caption? video?). Try C (yt-dlp) locally only, for the write-up. Don't start B. Apply the decision rule and report it.
6. **Spike 3: clip loop on phones.** A throwaway `/lab/clip` page that loops a YouTube range (muted, inline) and requests a wake lock. Keshav opens it on his phone and confirms.
7. Write `docs/spikes.md` with results, numbers and the recommended defaults (model, Instagram path). Log decisions D-09 onwards.

Acceptance
- [ ] Live URL loads the styled Home on a phone
- [ ] Spike 1 returns a valid recipe JSON for 2 YouTube videos; cost and latency measured and written down
- [ ] Spike 2 result on 5 reels from Vercel, with the decision rule applied
- [ ] Spike 3 confirmed on Keshav's phone
- [ ] `scripts/check-secrets.sh` passes; nothing secret in history
- [ ] At least 6 meaningful commits

## Phase 1: Test set and ground truth (≈1.5 h, can overlap with Phase 2)

Goal: know what "good" means before building the pipeline.

Tasks
1. Keshav supplies links for each slot in `docs/test-set.md` (YouTube-heavy if Instagram failed the spike).
2. For each video, draft a ground-truth file `eval/ground-truth/<id>.json` with ingredients (name, amount if stated, where it appears), step list with approximate start times, and is-recipe. Draft it from the description plus the video. **Keshav reviews and corrects each one.** Mark every file `reviewed_by_human: true` only after he has.
3. Write `eval/score.ts` (or a script) that compares a recipe JSON with the ground truth: ingredient recall, invented amounts without a tag, step coverage, and clip start error.

Acceptance
- [ ] 8 to 10 test links, every category covered or marked "couldn't find"
- [ ] Ground truth drafted for all, and reviewed by Keshav for at least 6
- [ ] Scoring script runs on the Phase 0 fixtures

## Phase 2: Thin slice, YouTube link to Recipe screen (≈4 h)

Tasks
1. URL parsing (`youtube.com/watch`, `youtu.be`, `/shorts/`, `/live/`, `m.youtube.com`, with timestamps or playlists in the query) with unit tests.
2. Pipeline stages 0 to 6 (`architecture.md` section 3) for YouTube: cache, metadata (Data API if `YOUTUBE_API_KEY` is set, otherwise oEmbed), guards, text gate, main extraction with the production prompt, post-processing, cache and cost log. Upstash Redis via the Vercel Marketplace (Keshav clicks Install; you guide him).
3. The production extraction prompt in `lib/ai/prompts/extract.ts`, versioned, following the trust rules in `product-spec.md` section 5. Gemini returns timestamps in seconds; clamp and pad them in code.
4. Streaming `ProcessingSteps` UI, then the **Recipe screen** to full design-system quality (header, completeness note, ingredients with estimated tags, steps preview).
5. Spend caps and IP rate limits (`architecture.md` section 9) wired in now.
6. Shareable `/r/[id]` route.

Acceptance
- [ ] Pasting a new YouTube link on the live site shows the Recipe screen in under 60 s; the same link again loads in under 1 s from cache
- [ ] A non-recipe video is refused with the designed message
- [ ] Real per-recipe cost logged and visible on `/admin/costs`
- [ ] Screenshots of Home, Processing and Recipe (phone and desktop, light and dark)
- [ ] Unit tests for URL parsing and the caps pass

## Phase 3: Cook it (≈5 h), the heart of the product

Tasks
1. Prep screen with a grouped checklist.
2. Cook screen exactly as specified in `design-system.md` section 4: `StepClip` loop, step text, step ingredients, `CheckpointCard` with "Show me", fixed-rule `SafetyLine`, `TimerButton` and `TimerTray`, the sticky Back / Next bar, tap-right and swipe to advance, wake lock, saved progress.
3. `FixesSheet` from the pre-written fixes (no AI call).
4. Done screen with the outcome rating (stored locally).
5. Mode toggle ("New to this" / "I cook often") affecting checkpoint length and whether fixes open by default.
6. Playwright smoke test: Home → sample recipe → Prep → Cook through all steps → Done, against a fixture.

Acceptance
- [ ] Keshav cooks (or dry-runs) one real recipe on his phone with the live app, and the screen never sleeps
- [ ] Clips loop on Android Chrome and iPhone Safari
- [ ] Two timers run at once and survive a refresh
- [ ] Smoke test passes; screenshots of every Cook state (normal, timer running, fixes open, safety line, last step)

## Phase 4: Fit it + Ask

Tasks: servings scaling with unit tests (vague amounts don't scale; ranges do); Indian units with friendly fractions; swaps inline; estimated-tag tooltip; completeness messages; `AskSheet` with 4 chips and a text box (streamed, at most 60 words, same language as the user, no food-safety guarantees); log cost per question.

Acceptance: scaling 2 to 5 servings is correct on a fixture; every estimated amount is tagged; chips give sensible answers on 3 fixtures; cost per question measured.

## Phase 5: Hard inputs

Tasks: Instagram caption-only (shortcode parsing tests; no video clips, StepClip shows "Open the original"); refusals (not a recipe, too long); multi-recipe (pick the first, list the rest); private or deleted video. Each shows its designed state.

Acceptance: every hard case gives a recipe, a partial with notes, or an honest refusal; never a hang or a raw error.

## Phase 6: Hardening + polish

Tasks: model fallback, retry and timeouts, `/api/health`, designed error states, 404, metadata and OG image, favicon, privacy note; design QA against design-system section 6 (light and dark); microcopy pass; samples on Home.

Acceptance: simulated failures show designed states; Keshav signs off the look on his phone.

## Phase 7: Eval (6 videos)

Tasks: run 6 test videos through `npm run eval`, score against ground truth, fill the results table in `docs/test-set.md`, update `docs/COSTS.md` with real cost and latency.

Acceptance: results table complete, honest failures included.

## Phase 8: Submission

Tasks: `docs/WRITEUP.md`, final `BUILD_LOG.md` pass, README with Mermaid diagram, secret scan of history, AI session logs in `ai-logs/`, rehearsal list. The photo check (S17) is described as "next week".

Acceptance: the checklist in `docs/brief.md` is fully ticked.
