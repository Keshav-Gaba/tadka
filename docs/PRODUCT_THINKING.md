# Tadka: product thinking

How we got from the brief to the MVP. The one-page write-up is [WRITEUP.md](WRITEUP.md), and every build decision is logged in [DECISIONS.md](DECISIONS.md).

## 1. Objective
Help home cooks get from a recipe video to a dish that turns out right the first time.
- **North star:** the share of cooks who reach the last step. Extractions count saves; finishing counts cooking.
- **Guardrails:** no invented amounts. Never say meat, egg or pressure-cooker food is done or safe. Under 5 US cents per recipe.
- **Constraints (from the brief):** link in, followable recipe out; 5 or more real test videos; $20 AI budget. The panel tests live, so reliability on unseen videos beats feature count.

**Method:** desk research (forums, a Reddit mirror, articles, Meta and Cookpad surveys), Keshav's user interviews, a scan of 9 competing apps, and a root-cause analysis. Personas and scores are evidence-based hypotheses, not measurements.

## 2. Personas and selection
We found six personas: Survival Cook (students, first-jobbers), **Weekday Family Cook**, Reel Hoarder (a behaviour across personas), Weekend Project Cook, Taste-of-Home Seeker and Goal-Driven Cook.

**Why the Weekday Family Cook.** They do the most cooking from video. 66% of Indian working professionals cook everyday meals themselves (Cookpad), and 85% of Indian women use Reels daily (Meta, 2026). They cook for others, so a failed dish costs the most. Households are also where a later health layer fits Circle Health.

We split them by confidence and motivation into four sub-personas. We target the two that depend on video:

| Sub-persona | Confidence and motivation | Priority |
|---|---|---|
| **New household cook** | Low; cooks out of necessity | **Primary** |
| **Inspired home cook** | High; cooks for pleasure | **Primary** |
| Routine daily cook | High; cooking is a chore | Later (wants speed, not guidance) |
| Household manager (directs a hired cook) | Varies | Hypothesis, no evidence yet |

| | **New household cook ("Priya")** | **Inspired home cook ("Sunita")** |
|---|---|---|
| **Demographics** | 24 to 32. Newly married, just moved to a metro, a new parent, or the hired cook left. Works full time | 35 to 50, in a metro. Has cooked for family for 10+ years. Has 300+ reels saved |
| **Kitchen** | Gas stove, pressure cooker, no oven | Gas stove, often an OTG, no oven |
| **Objective** | Make tonight's dish work, especially in front of family | Impress guests with something new, without risk |
| **Needs** | One trusted version, real amounts, "should look like this now" at each step, someone to ask | Translation to her kitchen (units, servings, swaps, stove instead of oven) and cues for an unfamiliar cuisine |
| **Challenges** | Can't judge doneness; andaaz amounts; forgets a detail and can't find it again; the screen sleeps | Recipe hidden behind "comment for recipe"; cups for 2 people; heavy cream vs Amul cream; her instincts don't apply |
| **Workarounds** | Calls mum, Googles, orders in | Screenshots, the Notes app, comparing tabs, maths in her head |
| **Arrives via** | Searching for a dish the same day | A reel or video she saved weeks ago |

Both share one core product and differ in how much adapting they need. That is a setting, not a second product.

## 3. User journey
Eight stages, in three phases. The personas differ before cooking. From set-up onwards they share a path, and that is where the emotional low point is.

| Phase | Stage | What breaks | Pains |
|---|---|---|---|
| **Before cooking** | 1 Discover | Can't tell a tested recipe from an AI-made one; 20 versions of one dish | P8, P9, P13 |
| | 2 Capture | Recipe behind "link in bio"; amounts only spoken | P1, P4, P11 |
| | 3 Retrieve and decide | Saved folder is a graveyard; versions compared by hand | P2, P13 |
| | 4 Plan and shop | Wrong servings, local ingredients differ, real time unknown | P4, P5, P7 |
| **At the stove** | 5 Set up | No list, so nothing is prepped; phone propped up | P3, P4 |
| | 6 Cook | Messy-hands rewinding; compressed time; no doneness cues | P3, P5, P6, P9 |
| | 7 Adapt and recover | Too salty, no cream, wrong pan: nobody to ask | P7, P10 |
| **After** | 8 Evaluate | Can't tell why it differs; fixes aren't saved | P2, P13 |

**v1 scope:** stages 2 and 4 to 7. All four core pains sit there.

## 4. Pain points
There are 13 pains, grouped by the job they block:
- **Getting the recipe out:** P1 recipe trapped in the video, P2 saved-reel graveyard, P11 bloat (intros, ads)
- **Following it at the stove:** P3 controlling and re-finding the video, P5 compressed time, P6 no checkpoints or doneness cues, P10 no one to ask
- **Fitting my kitchen:** P4 vague quantities (andaaz), P7 units, equipment and ingredients don't fit, P13 many versions with no way to compare
- **Trust and safety:** P8 recipes that don't work (AI and content farms), P9 food-safety misinformation
- **Access:** P12 accessibility

**Root cause.** One format does two jobs. Videos are built for discovery and views, while cooking needs a slow, complete reference. Tacit cues (heat, smell, andaaz) don't come through on screen, and every kitchen differs. Extraction fixes only about a third of the pain. P4, P5 and P6 aren't in the video to extract.

## 5. Prioritised pain points
Each pain was scored 1 to 5 on severity, frequency for each persona, and the gap left by existing apps, for a total out of 20.

| Pain | Total | Tier |
|---|---|---|
| P6 No checkpoints or cues | **19** | Core |
| P10 No one to ask | **18** | Core |
| P3 Controlling the video | **17** | Core |
| P4 Vague quantities | **16** | Core |
| P13 Many versions | 16 | Later (only one persona, and it happens before cooking) |
| P5 Compressed time, P7 Kitchen fit | 15 | Solved inside the core (times, swaps, units) |
| P8 Untrustworthy recipes | 15 | Later, as a way in |
| P1 Recipe trapped, P2 Graveyard | 12 | Table stakes: plumbing, not the pitch |
| P9 Safety | 12 | Safeguard inside every checkpoint |
| P11 Bloat, P12 Accessibility | 8 | Skip or later |

All four core pains happen at the stove, affect both personas and are poorly served. Together they describe one product.

## 6. Solutions
We generated 23 ideas and grouped them:

| Group | Ideas |
|---|---|
| **Trust it** | S1 recipe from a link, S2 steps tied to video moments, S3 completeness check |
| **Fit it** | S4 real amounts with estimates marked, S5 servings in katori and spoons, S6 kitchen profile, S7 Indian swaps, S9 prep checklist |
| **Cook it** | S11 clip on loop, S12 voice, S13 read aloud, S14 timers, S15 checkpoint per step, S16 safety flags |
| **Fix it** | S17 photo check, S18 live camera, S19 pre-written fixes, S20 Ask about this step, S21 human help |
| **Decide and keep** | S8 compare versions, S10 grocery handoff, S22 save my version, S23 creator tool |

**Gap in the market:** extraction is everywhere, video sync and voice exist, and YouTube Ask is free in Hindi. Nobody gives a **checkpoint per step**, an **assistant that knows the current step**, or **Indian-kitchen adaptation**.

## 7. Prioritised solutions (MVP)
**Scoring weights:**
- Impact on core pains: 30%
- Feasibility and reliability: 25%
- Differentiation: 20%
- Cost: 15%
- Reach: 10%

The cut line is 75 out of 100.

| Decision | Ideas (score) |
|---|---|
| **MVP** | S15 Checkpoint (92), S19 Fixes (90), S4 Real amounts (88), S20 Ask (85), S11 Clip loop (81), S5 Units (80), S2 Video sync (78), S9 Prep (76), S16 Safety (75) |
| **MVP by judgement** | S1 Extraction (64): the foundation. S14 Timers (70): almost free. S7 Swaps (68): half the inspired cook's pain. S3 Completeness (63): narrowed to what can be checked reliably |
| **Folded in** | S17 Photo check (71) became a photo option inside Ask. It answers "on track", "not yet" or "can't tell", and never says "done" or "safe" |
| **Next week** | S12 Voice, S13 Read aloud, S6 Kitchen profile |
| **Later or out** | S22 Save my version, S8 Compare, S10 Grocery (later). S18 Live camera, S23 Creator tool, S21 Human help (out) |

The MVP has three screens: **Recipe → Prep → Cook**. One setting, "New to cooking / I cook often", controls how much coaching each step shows.
