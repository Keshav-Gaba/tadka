# Product spec: guided cook mode on the source video

Source of truth for scope. It distils four research docs (pain points, personas, journeys and priorities, solutions and MVP). Links are at the end, and `docs/research/pain-points.md` holds the pain research in full.

## 1. The bet in one paragraph

Cooking videos are built to be watched, not cooked from. Turning a video into a recipe is now a commodity: ReciMe, Honeydew, Pestle and Snagbite all do it, and Sous and Cheftory already sync steps to the video. **No one tells the cook, at each step, whether they are on track, and no assistant knows which step the cook is on.** That is exactly where the two worst pains sit. So the product is a **guided cook mode built on the source video**. Paste a Reel or YouTube link and get a recipe with real amounts that fits an Indian kitchen. Then cook one step at a time, with that step's clip on loop, a checkpoint that says what "done" looks like, and help when it isn't going right.

The promise: **at every step, you know whether you're on track, and what to do if you're not.**

## 2. Who it is for

India-first. Both target users are sub-personas of the "Weekday Family Cook", and both depend on video recipes.

| | New household cook (primary) | Inspired home cook (primary) |
|---|---|---|
| Who | Newly married, newly moved out, new parent, or the hired cook left. Now feeds others every day. Example: Priya, 27, Pune, works in IT, in-laws visiting Tuesday | Experienced; tries new reel recipes on family and guests. Example: Sunita, 41, Delhi, 300+ saved reels, OTG but no oven |
| Confidence | Low; cooks out of necessity | High; cooks for pleasure |
| Enters through | "I need to make this tonight": searches and picks one video | A reel they saved weeks ago |
| Sharpest pains | No checkpoints, forgetting details between watching and cooking, andaaz quantities | Translating to an Indian kitchen (units, swaps, no oven), unfamiliar cuisine at the stove |
| Needs | Real amounts, "should look like this now", an answer when it goes wrong | Swaps, scaling for guests, cues for an unfamiliar technique |

Not designing for: professional chefs, meal-planning power users, bulk importers. Routine daily cooks and household managers who direct a hired cook come later.

**One product, one setting.** "New to this" shows full checkpoints and opens fixes by default. "I cook often" shows short checkpoints. Ask this once, on first use, and let the user change it any time.

## 3. Priority pains (scored by severity, frequency per persona, and gap vs existing apps, out of 20)

| Pain | Score | What it sounds like | Where we solve it |
|---|---|---|---|
| P6 No checkpoints or doneness cues | 19 | "Is it done? Did I burn it?" | Checkpoint on every step |
| P10 No one to ask mid-cook | 18 | "Too salty, and nobody can tell me how to fix it" | Pre-written fixes, then Ask |
| P3 Controlling and re-finding the video | 17 | "Where was that step?" with masala on my hands | Step clip on loop, big tap targets |
| P4 Vague quantities | 16 | "Andaaz se", or amounts said but never shown | Real amounts, estimated ones tagged |

Solved inside the core: P5 (time compressed by editing) becomes realistic time ranges on an Indian stove. P7 (doesn't fit my kitchen) becomes katori and spoons, Indian swaps and scaling. P8 (untrustworthy recipes) becomes a completeness check and honest tags. P9 (safety) becomes fixed-rule safety notes inside checkpoints. P1 (recipe trapped in the video) is the foundation. Later: P2 (saved-reel graveyard) and P13 (comparing versions).

The journey runs in 8 stages: discover, capture, retrieve, plan and shop, set up, cook, adapt and recover, evaluate. **v1 covers stages 2 and 4 to 7**, starting from a pasted link, because the brief starts there and all four core pains sit at stages 4 to 7.

## 4. MVP scope: four pillars on three screens

**Input is a link and nothing else** (Keshav's call, 13 Dec 2026). No file upload, no pasted text. **YouTube (long videos and Shorts) is the only supported source** (D-18). An Instagram link gets an honest message ("We only support YouTube links for now.") with a sample-recipe action.

| Pillar | Feature | What the cook gets | Pains |
|---|---|---|---|
| **Trust it** | S1 Recipe from a link | Ingredients, amounts and steps. Cheapest sources first (caption and description text), then the video itself | P1, P4 |
| | S2 Steps tied to the video | Every step knows its start and end time in the source video | P3 |
| | S3 Completeness check | Says when amounts are missing, an ingredient is used but never listed, or the recipe isn't actually in the video ("link in bio") | P8 |
| **Fit it** | S4 Real amounts | Concrete amounts. Any amount the video never gave carries an **estimated** tag, with a range for andaaz. No per-amount source badges | P4, P8 |
| | S5 Servings and Indian units | Scale to the number of people; cups become katori and spoons | P4, P7 |
| | S7 Indian pantry swaps | "Heavy cream" becomes Amul fresh cream, with a note on what changes | P7 |
| | S9 Prep checklist | Everything cut, measured and ready before the stove | P4, P5 |
| **Cook it** | S11 Cook mode | One step per screen, its clip on loop, screen kept on, big tap targets | P3, P5 |
| | S15 Checkpoint per step | What it should look, smell or sound like now, a realistic time on an Indian gas stove, a "show me" jump to the video moment, and a safety line where needed (S16) | P6, P5, P9 |
| | S14 Timers | One tap to start the time a step needs. Several can run at once, and they persist across steps | P5 |
| **Fix it** | S19 "Not looking right?" | The 2 or 3 likely failures at this step and how to fix each, written ahead of time (no extra AI call) | P10, P6 |
| | S20 Ask about this step | An assistant that knows the recipe and the current step, with one-tap chips: "too salty", "too thick", "don't have this", "is this done?" | P10, P7 |
| | S17 Check my pan (**out of scope for now, moved to next week, D-16**) | Snap the pan; AI compares it with the checkpoint. Labelled beta. Never says "safe to eat" | P6, P10 |

S17 ships only if text checkpoints prove accurate on the test set (Phase 9 gate). Ask is the first thing to throttle if the budget runs short. Fixes are never throttled.

### Screens and flow

1. **Home.** One input and nothing else to choose: "Paste a YouTube link". The platform is detected automatically. Below it, 2 or 3 sample recipes (cached, free) so a first-time visitor and the panel can try it instantly.
2. **Processing.** Honest, staged progress ("Reading the description", "Watching the video", "Writing checkpoints") instead of a bare spinner. Typically 10 to 40 seconds. Cache hits are instant.
3. **Recipe (Trust it + Fit it).** Title, source creator with a link, total time as an honest range, difficulty, servings control, and ingredients with amounts in katori and spoons (estimated ones tagged, swaps inline). A "Before you start" note only for what the cook must act on (recipe not in video, unlisted ingredient, partial steps). A multi-recipe video shows "Also in this video" chips, one per other dish. Guidance ("Your cooking experience": New to cooking / I cook often) collapses to one line once picked. One action: "Let's cook" (or "Continue · Step N").
4. **Prep (S9).** A tickable checklist grouped by "chop", "measure" and "keep ready". Primary action: "Start cooking".
5. **Cook (Cook it + Fix it).** One step per screen:
   - Top: the step's clip, looping and muted, with a "show full video" escape.
   - Step text (large), and the ingredients and amounts for this step.
   - Checkpoint card: "You're on track when…", the time range and heat, and a "Show me" button that jumps the clip to the reference moment. A safety line where relevant.
   - Timer button if the step has a duration. A timer tray persists across steps.
   - "Fix a problem" opens a sheet ("What's going wrong?") with the fixes. "Ask" opens a sheet with chips and a text box.
   - Back and Next are large and in the thumb zone. Swiping and tapping the right edge also advance. The screen stays awake.
6. **Done.** "How did it turn out?" (great / okay / not great, stored locally for metrics). Shows the final checkpoint against the video's final frame moment. Offers "Cook another".

Progress is saved locally, so a refresh or a phone call doesn't lose your place. Every recipe has a shareable URL.

## 5. Trust and UX rules

1. **Never invent silently.** An amount the source never gave is either kept in the creator's words with a sensible range ("a little ghee: about 1 to 2 tsp") or shown as a number with an **estimated** tag. The tag is the only provenance shown in the UI. Provenance is stored internally on every amount for evaluation.
2. **Refuse non-recipes.** A vlog, review or meme gets "This doesn't look like a recipe video", never a made-up dish.
3. **Say what's missing.** The completeness check lists gaps in plain words.
4. **Safety comes from rules, not the model.** Chicken, mutton, fish, egg, pressure-cooker release, deep frying and raw kidney beans trigger fixed safety lines (see `architecture.md`). The app never says food is "safe to eat".
5. **The video stays close.** Every step can be seen. Text never fully replaces the video where seeing matters (batter thickness, folding, colour).
6. **Indian kitchen by default, and say so.** Times assume a home gas stove on medium (PNG or LPG). Units are katori and spoons, alongside the original units. Swaps use Indian brands and staples. The assumption is shown once on the Recipe screen ("Times are for a home gas stove").
7. **Language.** Output is in English, keeping native ingredient names: "hing (asafoetida)", "kasuri methi (dried fenugreek leaves)". Ask understands Hindi and Hinglish and replies in the user's language.
8. **Glanceable from a metre away.** One decision per screen, big type, big targets, high contrast. Hands are messy, so never require precise taps in Cook mode.
9. **Fail honestly, with a next action.** Every error names what happened and offers a way forward (try another link, try a YouTube link, open a sample recipe).

## 6. Out of scope, and why (feeds the write-up)

| Idea | Why not now | What brings it back |
|---|---|---|
| Voice control, read aloud | Partial iPhone Safari support, noisy kitchens (cooker whistles, exhaust), Hinglish recognition is hard, and 3 competitors already have it. The looping clip and big targets remove most of the need | Next week, Chrome on Android first |
| Kitchen profile (PNG/LPG, OTG, cooker) | Rewriting steps per kitchen multiplies checkpoint errors | Later; MVP assumes a gas stove and says so |
| Detecting AI-made recipes | Unreliable; MVP keeps only the completeness check | Later, with flagged-recipe data |
| Save my version, accounts, library | Needs accounts; the brief is a single-link flow. Shareable URLs plus the cache cover "come back to it" | First addition after launch |
| Compare versions | 2 to 4 times the processing cost; happens before the stove | Later, as the Inspired cook's way in |
| Grocery handoff (Blinkit, Zepto) | Low impact on core pains; no public cart APIs | Later |
| Nutrition and health layer | Relevant to Circle Health, but estimates built on vague amounts are unreliable; needs the trust layer first | Next week, once amount confidence is measured |
| Live camera copilot | Streaming video for a whole cook blows the budget and needs low latency | Out until on-device models can do it |
| Creator tool, human experts | Needs creator adoption first; a person per question is too slow | Out |
| File upload, pasted recipe text | Keshav's call: the product is "paste a link, cook". Extra inputs add UI and edge cases without helping the core pains | Later, if another source becomes readable |
| TikTok and others | Not in the brief; TikTok is banned in India. The architecture adds them as another source adapter | Later |
| Native app | A mobile-first web app with wake lock is enough. PWA share target is the next step | Next week (PWA) |

## 7. Success metrics

| Level | Measure | Target |
|---|---|---|
| North star (post-launch) | Share of processed recipes where the cook reaches the last step in Cook mode | Baseline it; this measures "actually cooked from it" |
| Recipe quality | Ingredient recall and step accuracy against hand-made ground truth | ≥ 90% on the test set |
| Honesty | Invented amounts shown without an estimated tag | **0** |
| Video sync | Step clip starts within ±3 s of the real moment | ≥ 80% of steps |
| Checkpoints | Checkpoint matches what the video shows at that moment (hand review) | ≥ 80% rated correct |
| Refusal | Non-recipe videos refused; real recipes not refused | 100% / 0 false refusals on the test set |
| Cost | AI cost per new recipe | Median < $0.02, p90 < $0.05 |
| Latency | Time to the Recipe screen | p50 < 30 s, p90 < 60 s; cache hit < 1 s |
| Guardrail | "Couldn't extract" on genuine recipe videos | Rare, and always with a fallback offered |
| Diagnostic (post-launch) | Steps where cooks open fixes or Ask | Shows where recipes break |

## 8. Hypotheses this build tests

- A cook following a reel with checkpoints and fixes at hand gets a better dish and feels more confident than with the video alone.
- One model call can return amounts, timestamps, checkpoints and fixes reliably (if not, split into two calls; cost roughly doubles).
- Text checkpoints are accurate enough to trust (this gates the S17 photo check).

## Research links (Claude Docs; Keshav can open them, the terminal can't)
- Pain points: https://claude.ai/artifact/MwbCKiWmxCGSZ6fdTgVTBp (full copy in `docs/research/pain-points.md`)
- Personas: https://claude.ai/artifact/8wCzypVPeGTLXc1ax2Nr7s
- Journeys and priority pains: https://claude.ai/artifact/8EdmgaZh9PLqyoqaDQawWc
- Solutions and MVP scope: https://claude.ai/artifact/CUHe3zUPanFmXpEEpELYeN
