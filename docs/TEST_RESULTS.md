# Tadka: Test Set and Results

**Setup.** Live site, iPhone (Chrome), 14 Dec 2026. Each video was selected to stress one specific failure mode. Model routing: videos up to 3 minutes on Gemini 3.5 Flash-Lite, longer ones on Gemini 3.8 Flash.

## Results by video

| # | Video | Failure mode tested | Model | Result |
|---|---|---|---|---|
| 1 | [Kadhai Paneer](https://www.youtube.com/watch?v=nRPmoioNisI) (8:53, bundled sample) | Happy path; amounts in the description | 3.8 Flash | ✅ Pass. Defect found: an invented "Also in this video" list, read from description links. Fixed |
| 2 | [Chocolate chip cookies](https://youtu.be/f-M3JN_7LGU) (6:00) | Long video; timestamp accuracy | 3.8 Flash | ✅ Pass. 23–35 s, $0.018 |
| 3 | [Aloo paratha](https://youtu.be/TxqzbPd1v5Q) (Short, Hindi) | Hindi voiceover; short clips | 3.5 Flash-Lite | ✅ Pass |
| 4 | [Ranveer Brar recipe](https://youtu.be/j3pDXY9fqSo) | Vague, never-measured amounts | 3.8 Flash | ✅ Pass. Unstated amounts tagged "estimated" |
| 5 | [Cheesecake](https://youtu.be/Mfig-pIyh-g) (3:31) | Phone hang on the final stage | 3.8 Flash | ✅ Pass after fix. Initially hung on iPhone; fixed by sending the full recipe to the device. 34 s, $0.033 |
| 6 | [3 chutneys](https://youtu.be/i18ahV3fn-Y) | Several dishes in one video | 3.8 Flash | ✅ Pass. First dish made; "Also in this video" chips for the rest |
| 7 | [Cookies](https://youtu.be/q5ZLGWm4Ylo) (Short) | Recipe hosted on a blog | 3.5 Flash-Lite | ✅ Pass. "Before you start" note shown |
| 8 | [Samosa](https://youtu.be/SyB3VALcAc8) (Short) | Recipe hosted on a blog | 3.5 Flash-Lite | ✅ Pass. "Before you start" note shown |
| 9 | [Rameshwaram Cafe review](https://youtu.be/b3EpMiBCgJo) | Not a recipe | Text check only | ✅ Rejected, no video cost |
| 10 | [Banana bread, Preppy Kitchen](https://youtu.be/NLbx0d6sTZk) | Oven, 350°F, cups and grams | 3.8 Flash | ✅ Pass |
| + | "Me at the zoo" | Not a recipe | Text check only | ✅ Rejected in ~2 s |
| + | Instagram reel link | Unsupported input | None | ✅ "We only support YouTube links for now" |

**Summary: 10 of 10 pass, after two defects found in testing were fixed.**

## Accuracy

Scored automatically against draft ground truth for 4 videos (AI-drafted, not yet fully human-verified).

| Measure | Result |
|---|---|
| Ingredients found | 100% on all 4 videos |
| Unstated amounts tagged "estimated" | 100% |
| Step clips within 3 s of the true moment | Flash-Lite: 100% on a 1-min Short, 38% on a 3-min video, 25–80% on a 9-min video. 3.8 Flash: 88–100% on the 9-min video. Basis for routing longer videos to 3.8 Flash |

## Defects and fixes

| Defect | Root cause | Fix |
|---|---|---|
| Recipe page hung on phones only | Recipes held in server memory; the phone's next request reached a different server instance | Full recipe sent to the device with the result and kept in the browser tab |
| Invented "other recipes" | Model read description links to other videos as dishes in this video | Prompt rule added; sample corrected |
| Timestamps such as 8:08 returned as "808" | Model asked for seconds; invisible on 60-second videos | Timestamps returned as text and converted in code |

## Cost (measured on OpenRouter)

| Call | Model | Cost | Latency |
|---|---|---|---|
| Short (60 s) | 3.5 Flash-Lite | $0.008 | ~3 s model time |
| 3:10 video | 3.5 Flash-Lite | $0.011 | ~6 s model time |
| 3:31 video | 3.8 Flash | $0.033 | 34 s end to end |
| 6:00 video | 3.8 Flash, minimal reasoning | $0.018 | 23 s |
| 8:53 video, second dish | 3.8 Flash | $0.059 | 35 s |
| Non-recipe rejected | Text check | ~$0 | ~2 s |
| Ask, text / with photo | 3.5 Flash-Lite | $0.0004 / $0.0007 | |

**Typical new recipe: $0.01–0.03; long videos ≈ $0.06; cached repeat $0. Total build spend ≈ $0.50 of $20.**

## Not yet covered

- Testing ran on iPhone (Chrome). iPhone Safari and Android Chrome to be checked before the review call.
- Checkpoint accuracy is not yet scored by a human against each video.
