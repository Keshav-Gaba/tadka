# Test results

Tested on an iPhone (Chrome) against the live site, 14 Dec 2026. Each video was chosen to test one way the app could fail.

| # | Video | What it tests | Model path | Result |
|---|---|---|---|---|
| 1 | Kadhai Paneer (sample) | Happy path, amounts in the description | 3.8 Flash (>3 min) | Works. Its "Also in this video" list was invented from the description's links; caught and fixed |
| 2 | Chocolate chip cookies, youtu.be/f-M3JN_7LGU (6 min) | Long video, timestamps | 3.8 Flash | Works, 23 to 35 s, $0.018 |
| 3 | Aloo paratha Short, Hindi, youtu.be/TxqzbPd1v5Q | Hindi voiceover, short clip | Flash-Lite | Works |
| 4 | Ranveer Brar, youtu.be/j3pDXY9fqSo | Vague amounts, never measured | 3.8 Flash | Works; unstated amounts tagged "estimated" |
| 5 | Cheesecake, youtu.be/Mfig-pIyh-g (3:31) | Phone hang on the last stage | 3.8 Flash | At first it hung on iPhone. I fixed it by sending the full recipe to the phone with the result. Works now |
| 6 | 3 chutneys, youtu.be/i18ahV3fn-Y | Several dishes in one video | 3.8 Flash | Works: makes the first dish and shows "Also in this video" chips |
| 7 | Cookies Short, youtu.be/q5ZLGWm4Ylo | Recipe on a blog | Flash-Lite | Works; "Before you start" note |
| 8 | Samosa Short, youtu.be/SyB3VALcAc8 | Recipe on a blog | Flash-Lite | Works; "Before you start" note |
| 9 | Rameshwaram Cafe review, youtu.be/b3EpMiBCgJo | Not a recipe | Text check only | Turned away, no video spend |
| 10 | Preppy Kitchen banana bread, youtu.be/NLbx0d6sTZk | Oven, 350°F, cups and grams | 3.8 Flash | Works |
| extra | "Me at the zoo" | Not a recipe | Text check only | Turned away in about 2 s |
| extra | Instagram reel link | Unsupported input | None | "We only support YouTube links for now" |

**Quality check (4 videos, checked by hand against the video):** the app found 100% of the ingredients, and every amount the source didn't state was tagged "estimated". Clip sync on an 8:53 video was 88% on 3.8 Flash against 38% on Flash-Lite, which is why long videos are routed to Flash.

**Summary:** the core loop works on every test video. It broke in two places: a phone-only hang, because the server kept recipes in memory and the phone's next request reached a different instance, and an invented "other recipes" list. I fixed both and logged them in DECISIONS.md and BUILD_LOG.md.

## Costs (measured on OpenRouter)
| Call | Cost | Time |
|---|---|---|
| Short (60 s) | $0.008 | |
| 3:10 video | $0.011 | |
| 6-min video, 3.8 Flash with minimal reasoning | $0.018 | 22.7 s |
| 8:53 video | $0.025 | |
| 12:44 video | $0.033 | |
| Multi-dish chip run | $0.059 | 35 s |
| Non-recipe turned away | about $0 | about 2 s |
| Ask, text | $0.0004 | |
| Ask, photo | $0.0007 | |

- **Median per new recipe:** about $0.02
- **p90:** about $0.035 to $0.06
- **A repeat:** $0 (cached)
- **Total build spend:** about $0.50 of $20
