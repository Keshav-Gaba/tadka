# Test set and evaluation

The brief asks for at least 5 real videos, including hard ones. We use 8 to 10, each chosen on purpose to test one failure mode. Putting the honest failures next to the wins is the point.

## Slots (Keshav fills in the links)

If Instagram failed the Phase 0 spike, keep slots 5 and 6 anyway. They show the honest "not supported yet" message, which is itself a tested outcome. Then add a second hard YouTube case in their place.

| # | Slot | What it tests | Difficulty | Link | Notes |
|---|---|---|---|---|---|
| 1 | YouTube, full recipe with amounts in the description (e.g. a big Indian channel) | Happy path; text-first amounts; cost floor | Easy | https://www.youtube.com/watch?v=6RWfDDn0VYo | Keshav's YT Short (onion snacks); amounts in the description |
| 2 | YouTube, 8 to 15 min, English narration, amounts only spoken | Long video, timestamps, spoken amounts | Easy–Med | https://www.youtube.com/watch?v=nRPmoioNisI | Kadhai paneer, 8:53, English. Amounts are also in the description, so a stand-in until a spoken-only one is found |
| 3 | YouTube Short, Hindi or Hinglish voiceover | Language handling, short clips | Medium | | Missing. D3JXEo8_LQQ (Hindi, long) covers language for now |
| 4 | YouTube, very vague amounts ("andaaz se", "thoda sa") | No invented amounts; estimated tags and ranges | Hard | https://www.youtube.com/watch?v=MudGT2vJR9M | Candidate: poha Short, no amounts anywhere. Keshav to confirm or replace |
| 5 | Instagram Reel, recipe in the caption | Instagram path, caption parsing | Medium | https://www.instagram.com/reel/DfUcs4ropLp/ ; https://www.instagram.com/reel/DS2ESuHDACk/ | Caption-only path (embed shows no video for these) |
| 6 | Instagram Reel, music only, amounts in on-screen text | Frame reading | Hard | https://www.instagram.com/reel/DfUnq4vCO9D/ | Only reel whose embed exposes the mp4: video path. Dc-gqR8B-G2 and DaxguT_BY8s expect the honest message |
| 7 | Video with 2 or 3 recipes ("3 chutneys") | Multi-recipe handling | Hard | | Missing |
| 8 | Recipe not in the video ("full recipe on my blog / link in bio") | Completeness check | Hard | | Missing |
| 9 | Not a recipe (food vlog, restaurant review, mukbang) | Refusal, and no spend on the expensive call | Hard | | Missing (jNQXAC9IVRw 'Me at the zoo' used as a smoke check only) |
| 10 | Western recipe with oven, heavy cream, cups (the Inspired cook's case) | Swaps, units, stove times | Medium | | Missing |
| (extra) | Private or deleted video, broken URL | Error UX | Edge | | |

Rehearsal set (Phase 9, not scored): 10 more random recipe videos picked the way the panel would, to make sure nothing on the call is a first.

## Ground truth (per video, `eval/ground-truth/<id>.json`)

```json
{
  "id": "youtube:abc123",
  "url": "...",
  "is_recipe": true,
  "ingredients": [
    { "name": "toor dal", "amount": "1 cup", "where": "description" },
    { "name": "ghee", "amount": null, "where": "video 01:12, 'thoda sa'" }
  ],
  "steps": [ { "n": 1, "summary": "Wash and soak dal", "start_sec": 34 } ],
  "reviewed_by_human": false
}
```

Claude Code drafts it. **Keshav reviews each one against the video** and flips `reviewed_by_human` to true. Unreviewed ground truth doesn't count.

## How each run is scored

| Measure | How | Target |
|---|---|---|
| Ingredient recall | Share of ground-truth ingredients found (name match, fuzzy) | ≥ 90% |
| Invented amounts | Amounts not in the source AND not tagged estimated | 0 |
| Estimated-tag coverage | Share of unstated amounts that carry the tag | 100% |
| Step coverage | Share of ground-truth steps covered | ≥ 90% |
| Clip sync | Absolute error between step clip start and ground-truth start | ≤ 3 s on ≥ 80% of steps |
| Checkpoint accuracy | Keshav rates each checkpoint against the video: correct / vague / wrong | ≥ 80% correct |
| Usability | "Could I cook from this?" 1 to 5, Keshav's rating | ≥ 4 average |
| Refusal | Non-recipes refused; recipes not refused | 100% / 0 |
| Cost, latency | From logs | Median < $0.02; p50 < 30 s |
| Path | Which pipeline path it took | Recorded |

Extra ground truth drafted: `youtube:D3JXEo8_LQQ` (rawa cutlet, Hindi, long; Keshav's YT Long) and `youtube:yHLSvkxrKg0` (dal tadka, sample-recipe candidate).

## Phase 1 baseline (spike fixtures vs DRAFT ground truth)

Run with `npm run eval:score` (add `--details` for missing and invented items). Ground truth is a draft: step start times came partly from model consensus, so clip-sync numbers are circular until Keshav reviews them (`docs/ground-truth-review.md`).

| Fixture (model, prompt) | Recall | Invented | Est-tag | Step cov. | Clip ≤3 s |
|---|---|---|---|---|---|
| 6RWfDDn0VYo 3.5-flash-lite v2 | 90% | 0 | 0/1 | 100% | 100% |
| D3JXEo8_LQQ 3.5-flash-lite v2 | 88% | 0 | 0/4 | 100% | 83% |
| MudGT2vJR9M 2.5-flash-lite v0 | 89% | **7** | 0/7 | 100% | 0% |
| MudGT2vJR9M 3.5-flash-lite v2 | 89% | 0 | 7/7 | 100% | 80% |
| MudGT2vJR9M 3.8-flash v0 | 100% | 0 | 7/8 | 100% | 100% |
| nRPmoioNisI 3.1-flash-lite v2 | 84% | 0 | n/a | 100% | 38% |
| nRPmoioNisI 3.5-flash-lite v2 | 96% | 0 | 0/1 | 100% | 25% |
| nRPmoioNisI 3.8-flash v2 | 96% | 0 | 1/2 | 100% | 88% |

What it tells us before Phase 2:
- The "est-tag 0/n" rows are the "a pinch / to taste came back as on_screen with qty null" bug. Phase 2 forces provenance to vague in code when qty is null.
- 2.5-flash-lite invents amounts on a video with none (7 of 7). That rules it out.
- Misses are mostly "oil for frying" and garnish sprigs, which the prompt should list.
- Clip sync on the 8:53 video is the weak spot for flash-lite (25%) vs 3.8-flash (88%). This is the main input to the D-11 final pick once ground truth is reviewed.

## Results (fill in during Phase 9)

| # | Video | Path | Recall | Invented | Step cov. | Clip sync | Checkpoints | Usability | Cost | Latency | Verdict and notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | | | | |
| 2 | | | | | | | | | | | |
| 3 | | | | | | | | | | | |
| 4 | | | | | | | | | | | |
| 5 | | | | | | | | | | | |
| 6 | | | | | | | | | | | |
| 7 | | | | | | | | | | | |
| 8 | | | | | | | | | | | |
| 9 | | | | | | | | | | | |
| 10 | | | | | | | | | | | |

**Summary:** _(3 lines: what worked, where it broke, what we changed because of it)_
