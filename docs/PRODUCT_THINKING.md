# Tadka: product thinking

This document explains how I went from the case brief to the product I built: who it's for, what problem it solves, and why I built these features and not others. The one-page write-up is in [WRITEUP.md](WRITEUP.md).

## 1. Problem and objective

Recipe videos are made to be watched, not cooked from. A 60-second reel is great for deciding what to cook. It is a poor guide once you're at the stove with masala on your hands. Turning a video into a written recipe is already solved by many apps. The harder moment comes mid-cook: *"Is this right? And what do I do if it isn't?"*

**Objective:** help home cooks get from a recipe video to a dish that turns out right the first time.

| | |
|---|---|
| **Success metric** | The share of cooks who reach the last step of a recipe they started. Counting recipes extracted only measures saving. Finishing measures cooking |
| **Guardrails** | Never invent an amount. Never tell someone that meat, egg or pressure-cooker food is done or safe. Keep the AI cost under 5 US cents per recipe |
| **Constraints** | A link goes in and a recipe someone can follow comes out. It has to work on real videos I haven't seen before, on a $20 AI budget |

## 2. How I researched it

- **Desk research.** I read cooking forums, Reddit threads (through mirrors), first-person articles, and surveys from Meta and Cookpad.
- **User interviews.** I spoke with home cooks who regularly cook from videos.
- **Competitor review.** I looked at 9 apps: ReciMe, Honeydew, Pestle, Snagbite, Sous, Cheftory, SideChef, YouTube Ask and ChefPerfect.

Four findings from the interviews shaped the product:
1. People forget details between watching a video and cooking.
2. They can't find the right moment when they rewind.
3. Nothing tells them mid-cook whether they're on track.
4. They translate international recipes to an Indian kitchen in their heads.

## 3. Who I'm building for

I found six types of people who cook from videos:
- **Students and first-jobbers** learning to survive on home food
- **Family cooks** who run a household's daily meals
- **Reel savers**, who save hundreds of food reels and cook few. This is a habit that runs across all six types
- **Weekend hobbyists**
- **People away from home** recreating family dishes
- **Fitness-focused cooks**

**I chose the family cook.** They cook from video the most:
- 66% of Indian working professionals cook their everyday meals themselves.
- 85% of Indian women watch Reels daily.

They also cook for others, so a failed dish costs them the most. And the household is where a future health and nutrition layer would matter.

Within family cooks, I focused on the two who depend on video recipes:

| | **New household cook** | **Inspired home cook** |
|---|---|---|
| **Who** | 24 to 32. Newly married, just moved to a metro, a new parent, or the hired cook left. Works full time | 35 to 50, living in a metro. Has cooked for the family for 10 or more years. Has 300+ food reels saved |
| **Kitchen** | Gas stove, pressure cooker, no oven | Gas stove, often an OTG, no oven |
| **Goal** | Make tonight's dish work, especially in front of family | Impress guests with something new, without risk |
| **Needs** | One version to trust, real amounts, a sign at each step that things are on track, someone to ask | A recipe translated to her kitchen (units, servings, swaps, stove instead of oven) and cues for a cuisine she doesn't know |
| **Struggles with** | Judging doneness, "andaaz" amounts, finding a step again, the screen going to sleep | Recipes hidden behind "comment for recipe", cups and ounces for 2 people, ingredients she can't buy, instincts that don't apply |
| **Today she** | Calls her mother, Googles, or orders in | Takes screenshots, keeps notes, compares tabs, does the maths in her head |

I set aside two other family cooks. The routine daily cook wants speed, not guidance. The household manager, who passes recipes to a hired cook, is a hypothesis I have no evidence for yet.

**One product serves both.** The new cook needs guidance to learn. The inspired cook needs it to adapt something unfamiliar. The difference is how much coaching each wants, so the product handles it with a single setting rather than two products.

## 4. The journey from video to plate

| Phase | What the cook does | What goes wrong |
|---|---|---|
| **Find** | Searches for a dish, or scrolls and saves reels | Twenty versions of the same dish, and no way to tell a tested recipe from an AI-made one |
| **Capture and plan** | Gets the recipe out, plans servings, shops | The recipe is "in the comments" or "link in bio". Amounts are only spoken. Servings and ingredients don't match |
| **Set up** | Props up the phone, starts prepping | No ingredient list, so nothing is ready. The screen goes to sleep |
| **Cook** | Follows the video step by step | Rewinds with messy hands. Onions take 12 minutes, not 2. There's no way to tell if it's done |
| **Recover** | Fixes what went wrong | Too salty, no cream, the wrong pan, and nobody to ask |
| **Finish** | Serves and judges the result | Can't tell why it looks different, and the fixes are forgotten next time |

**The worst moments for both cooks are at the stove** (set up, cook, recover). That is where I focused.

## 5. Pain points

I grouped what I found into six problems, in the order a cook meets them:

1. **"Getting the recipe out is a chore."** The recipe sits behind captions, comments, blog links and long intros. Saved reels pile up and are never cooked.
2. **"I don't know which version to trust."** One dish has dozens of versions. AI-made and content-farm recipes are growing. Food-safety advice in videos is often wrong.
3. **"The amounts are guesswork."** Recipes say "a pinch", "andaaz se", or mention an amount once and never show it. Indian cooking runs on judgement by eye, so this hurts beginners most.
4. **"It doesn't fit my kitchen."** Cups and ounces, an oven, heavy cream, a recipe for 2 when there are 5 to feed.
5. **"I lose my place at the stove."** Pausing and rewinding with dirty hands, a screen that sleeps, and forgetting a detail with no way to find that moment again.
6. **"I can't tell if I'm on track, and nobody can help."** Editing squeezes 12 minutes of browning into 3 seconds. Heat, smell and texture don't come through a video, so mistakes show up only at the end. When something goes wrong mid-cook, there's no one to ask.

**The root cause:** one format is doing two jobs. Videos are built to be discovered and watched, while cooking needs a slow, complete reference. Extraction fixes only the first problem. The amounts, the timing and the cues aren't in the video to be extracted. They have to be inferred and added at the stove.

## 6. Which pain points matter most

I scored each problem from 1 to 5 on four things: how badly it hurts, how often each of my two cooks hits it, and how poorly existing apps solve it. The maximum is 20.

| Problem | Score | Decision |
|---|---|---|
| Can't tell if I'm on track (no doneness cues) | **19** | Core |
| Nobody to ask mid-cook | **18** | Core |
| Losing my place in the video | **17** | Core |
| Amounts are guesswork | **16** | Core |
| Doesn't fit my kitchen | 15 | Solve inside the core with units, servings and swaps |
| Which version to trust | 15 to 16 | Later. It happens before cooking, when there's still time |
| Getting the recipe out | 12 | Must work, but many apps already do it |

All four core problems happen at the stove, affect both cooks, and no app solves them well. Together they point to one product: **a guide that stays with you at the stove.**

## 7. Solutions I considered

For each core problem, I listed several options before choosing one:

| Problem | Options I considered | What I chose |
|---|---|---|
| Can't tell if I'm on track | A checkpoint for each step; a photo check of the pan; a live camera that watches the pan | **A checkpoint on every step**: what it should look, smell or sound like, with a realistic time on an Indian gas stove and safety notes. Also a **photo check inside Ask** |
| Nobody to ask | Pre-written fixes for each step; an AI assistant; human experts | **Pre-written fixes** for the 2 or 3 likely failures at each step, plus **Ask**, which knows the step you're on. Human help is too slow at the stove |
| Losing my place | Each step's clip on loop; voice control; reading steps aloud | **One step per screen with its own clip on loop**, big buttons, and the screen kept on. Voice waits (see below) |
| Amounts are guesswork | Show where each amount came from; estimate missing amounts | **Clear amounts, with "estimated" on any the video never gave.** Labelling every amount's source added noise |
| Doesn't fit my kitchen | Servings and Indian units; ingredient swaps; a full kitchen profile | **Servings in katori and spoons, plus Indian swaps.** A kitchen profile waits |
| Getting the recipe out | Read the video; read the description first | **Read the description first, then the video once.** It's cheaper, and it turns away non-recipes early |

**What the market already does.** Many apps extract recipes. Two sync steps to the video. Several have voice control. YouTube's own Ask is free and speaks Hindi. **None gives a checkpoint at every step, none has an assistant that knows which step you're on, and none adapts to an Indian kitchen.** That is the gap I built for.

## 8. How I prioritised the MVP

I scored 23 ideas out of 100 on five criteria and set the cut-off at 75:

| Criterion | Weight |
|---|---|
| Impact on the core problems | 30% |
| Works reliably on unseen videos | 25% |
| Nobody else does it | 20% |
| Low AI cost | 15% |
| Useful to both cooks | 10% |

**Top-scoring ideas:**
- Step checkpoints: 92
- Pre-written fixes: 90
- Honest amounts: 88
- Step-aware Ask: 85
- Clip on loop: 81
- Servings and Indian units: 80
- Steps tied to the video: 78
- Prep checklist: 76
- Safety notes: 75

**Added on judgement, despite lower scores:**
- **Recipe extraction:** everything depends on it.
- **Timers:** almost free to add.
- **Indian swaps:** half of the inspired cook's problem.
- **A "Before you start" note:** says what the video leaves out.

**The MVP** is three screens that follow the cook:
1. **Recipe:** ingredients with honest amounts, servings in katori and spoons, swaps, and a note if the video leaves something out.
2. **Get ready:** a prep checklist, so the stove never waits on you.
3. **Cook:** one step at a time with its clip on loop, a checkpoint, a timer, safety notes, "Fix a problem", and Ask with an optional pan photo.

A setting, *"New to cooking / I cook often"*, controls how much coaching each step shows.

**What I left out on purpose:**
- **Voice control:** speech recognition works poorly on iPhones, kitchens are loud, and competitors already have it. The looping clip and big buttons remove most of the need to touch the phone.
- **Instagram:** from a server, I could reach the video for only 1 reel in 5. YouTube done well beats Instagram done badly.
- **Saving, comparing versions, grocery lists:** they happen away from the stove and need accounts.
- **Live camera, human experts:** too costly or too slow for now.

## 9. How I'd know it works

**What I'd measure:**
- The share of cooks who reach the last step
- Which steps make cooks open "Fix a problem" or Ask, since that shows where recipes break
- How often cooks change an estimated amount

**What I'd test next with users:**
- Do beginners trust a written checkpoint?
- Do cooks lean more on checkpoints or on Ask?
- Does a clip per step reduce mistakes compared with text alone?
- Does the new cook want one recommended version, or to compare?
