# Test set and evaluation

The brief asks for at least 5 real videos, including hard ones. We use 8 to 10, each chosen on purpose to test one failure mode. Putting the honest failures next to the wins is the point.

## Slots (Keshav fills in the links)

If Instagram failed the Phase 0 spike, keep slots 5 and 6 anyway. They show the honest "not supported yet" message, which is itself a tested outcome. Then add a second hard YouTube case in their place.

| # | Slot | What it tests | Difficulty | Link | Notes |
|---|---|---|---|---|---|
| 1 | YouTube, full recipe with amounts in the description (e.g. a big Indian channel) | Happy path; text-first amounts; cost floor | Easy | | |
| 2 | YouTube, 8 to 15 min, English narration, amounts only spoken | Long video, timestamps, spoken amounts | Easy–Med | | |
| 3 | YouTube Short, Hindi or Hinglish voiceover | Language handling, short clips | Medium | | |
| 4 | YouTube, very vague amounts ("andaaz se", "thoda sa") | No invented amounts; estimated tags and ranges | Hard | | |
| 5 | Instagram Reel, recipe in the caption | Instagram path, caption parsing | Medium | | |
| 6 | Instagram Reel, music only, amounts in on-screen text | Frame reading | Hard | | |
| 7 | Video with 2 or 3 recipes ("3 chutneys") | Multi-recipe handling | Hard | | |
| 8 | Recipe not in the video ("full recipe on my blog / link in bio") | Completeness check | Hard | | |
| 9 | Not a recipe (food vlog, restaurant review, mukbang) | Refusal, and no spend on the expensive call | Hard | | |
| 10 | Western recipe with oven, heavy cream, cups (the Inspired cook's case) | Swaps, units, stove times | Medium | | |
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
