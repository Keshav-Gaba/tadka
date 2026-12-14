# Submission: write-up outline and call plan

## One-page write-up (`docs/WRITEUP.md`, written in Phase 11)

Keep it to one page. Lead every section with the point, use numbers, and link to the docs for depth.

1. **The problem, in one line.** Videos are built to be watched, not cooked from. The worst moment is at the stove: "is this right, and what do I do if it isn't?"
2. **Key decisions and why** (3 to 5 bullets): build for the stove, not extraction (D-02); a checkpoint plus pre-written fixes on every step (D-03, D-05); estimated tags instead of fake precision (D-04); read the video once, text first (D-08); link-only input, YouTube guaranteed (D-09); one cheap model call per recipe, cached.
3. **What we chose not to build:** voice, kitchen profile, accounts and saved versions, compare versions, grocery, nutrition, live camera, upload and paste fallbacks. One line each, with the reason (from `product-spec.md` section 6).
4. **What can go wrong and how the app handles it:** the top 5 rows of the failure table, including the Instagram outcome stated honestly.
5. **What one recipe costs:** measured median and p90 from `COSTS.md`, what $20 buys, and the levers (cache, text gate, small model, caps).
6. **Another week:** S17 photo check (if not built), voice on Android Chrome, PWA share target from Instagram and YouTube, Instagram via a scraper API or upload, a health and nutrition layer once amounts are trusted (Circle Health fit), "save my version", and an automated eval on every prompt change.
7. **Test results:** one line plus a link to the `test-set.md` table.

## The 45-minute call

| Time | Segment | Content |
|---|---|---|
| 0–5 | Framing | Why video fails at the stove (the 4 core pains), who it's for, and the bet: a checkpoint at every step. What was left out on purpose |
| 5–15 | Demo | An easy YouTube recipe from link to Cook mode (clip loop, checkpoint, timer, "Not looking right?", Ask). Then a hard one (Hindi, or vague amounts → estimated tags). Then a failure (non-recipe refusal, or an Instagram limit) |
| 15–25 | Under the hood | The pipeline (text gate → one video call → code post-processing), provenance, safety rules, cost per recipe, test-set results including failures |
| 25–40 | Their videos, live | Narrate what the app is doing. Pre-run 10 to 15 random videos beforehand so nothing is a first |
| 40–45 | Next | The next-week list, what to measure in production (cooks reaching the last step), and what working with AI taught you |

Questions to rehearse: Why this model and not a bigger one? How do you know the output is correct? What happens when Instagram or YouTube changes tomorrow? What would 10,000 users a day cost? What would you cut with half the time? Where did AI mislead you? Why not voice? Why would someone use this over YouTube Ask?

## The presentation
The deck is built separately, in the planning thread, from the research docs, `DECISIONS.md`, test results and screenshots. Keep `docs/screenshots/` current so it has real visuals.
