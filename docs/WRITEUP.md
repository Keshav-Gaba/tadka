# Tadka: write-up

**Live:** https://tadka-swart.vercel.app · **Product thinking:** [PRODUCT_THINKING.md](PRODUCT_THINKING.md) · **Tests:** [TEST_RESULTS.md](TEST_RESULTS.md) · **Decisions:** [DECISIONS.md](DECISIONS.md)

Paste a YouTube recipe link and cook step by step. Each step has its own clip on loop, a checkpoint for what "on track" looks like with a realistic time on a gas stove, a timer, safety lines, pre-written fixes, and an Ask that knows the step and accepts a pan photo. It's built for new and inspired home cooks, whose worst moment is at the stove, not at extraction.

## Key decisions
- **Build for the stove, not for extraction.** The top pains are no checkpoints (19 of 20), no one to ask (18) and losing your place in the video (17). Extraction is already a commodity.
- **Honest amounts.** Any amount the video never gave gets an "estimated" tag. Amounts show in katori and spoons and scale with servings.
- **Text first, then one video call.** The description and metadata turn away non-recipes in about 2 s. Then Gemini watches the YouTube URL once, with no download. Code converts timestamps and adds units, and safety lines come from fixed rules.
- **Route by length.** Videos of 3 minutes or less use Flash-Lite. Longer ones use 3.8 Flash, which got clip sync right on 88% of steps against Flash-Lite's 38%.
- **YouTube only.** From a server, the Instagram video was reachable for 1 reel in 5. The app says so plainly.

## What we didn't build
- **Voice:** partial iPhone support, loud kitchens, and competitors already have it. A looping clip with big buttons covers most of the need.
- **Kitchen profile:** it would multiply checkpoint errors. The app assumes a gas stove.
- **Accounts, save my version, compare versions, grocery:** these happen away from the stove.
- **Live camera and Instagram.**

## What can go wrong
| Case | What the app does |
|---|---|
| Not a recipe | Turns it away in about 2 s, with no video spend |
| Vague amounts | Tags them "estimated" and never invents a number |
| Recipe on a blog | Shows a "Before you start" note |
| Several dishes in one video | Makes the first one; "Also in this video" chips open the rest |
| Slow model | Retries on Flash-Lite at 90 s; shows a designed error at 150 s |
| Wrong checkpoint | Each checkpoint sits under the matching clip, so the cook can compare. A photo in Ask never says meat or egg is "done" |

**AI mistakes we caught:** the model wrote 8:08 as "808", and it invented extra dishes from links in the video description. Both are fixed.

## Cost per recipe (measured)
- **Short:** $0.008
- **6-minute video:** $0.018
- **13-minute video:** $0.033
- **Cached repeat:** $0
- **Ask:** $0.0004 per question

The median is about **$0.02** per recipe, so $20 covers about 1,000 recipes. The whole build used about $0.50.

## With another week
- **Photo check:** test it on real pans.
- **Voice:** on Android Chrome first.
- **Instagram:** through a share target and a scraper API.
- **Save my version**
- **Automated eval:** run it on every prompt change.
- **Health layer:** nutrition per serving, a fit for Circle Health.
- **Measure:** the share of cooks who reach the last step.

## Test results
10 of 10 test videos worked on an iPhone. The set includes Hindi, vague amounts, three recipes in one video, a recipe on a blog, a non-recipe (turned away) and an oven recipe in cups. On 4 videos checked by hand, the app found 100% of the ingredients and tagged every unstated amount. Details: [TEST_RESULTS.md](TEST_RESULTS.md).
