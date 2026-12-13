Source: https://claude.ai/artifact/MwbCKiWmxCGSZ6fdTgVTBp

# Cooking from videos and reels: user pain points research
 · 

## TL;DR
Cooking videos are built to be watched, not cooked from. Every pain below traces back to that one mismatch: the format and its incentives serve discovery and engagement, while the cook needs a reference they can execute with dirty hands, in their own kitchen.
The recipe is trapped inside the video. Quantities flash by or are never stated, and the text sits behind "recipe in comments", a link in bio, or a comment-a-keyword-to-get-a-DM funnel.
Saving is not cooking. People hoard hundreds of reels and cook a handful. Saved folders are unsearchable and have no ingredient view, so the reels never come back at decision time.
Controlling video while cooking is hostile. Pausing and rewinding with messy hands, no scrub bar on Reels, screens that sleep, and loops that restart are the most-cited mechanical pain.
Videos lie about time and hide cues. Editing compresses 15 minutes of browning into 3 seconds. Heat, pan size, smell, sound and doneness cues are invisible, so the result looks different and the cook can't tell why.
Quantities are vague or inconsistent. "A pinch", heaped spoons, Indian vs US cups, and creators who say 2 tbsp but pour 4 all break replication. This is acute in Indian cooking, which runs on andaaz (judgement by eye).
Recipes don't fit the viewer's kitchen. Missing ingredients, other equipment, more or fewer servings, a different stove: none of this is adapted, and there is no one to ask mid-cook.
A growing share of recipes simply don't work. Content farms, rage-bait "hacks" and now AI-generated recipe videos produce dishes nobody has cooked. Trust is collapsing.
Safety is an afterthought. In one 2026 study, 76 of 100 TikTok food-handling videos contradicted official food-safety guidance.
Cooks can't tell if they're on track, and must stitch recipes together by hand. There are no checkpoints mid-cook, so mistakes surface only at the end. Choosing between many versions of a dish means comparing them by hand (both from your user research).
The biggest open gap is not extraction, which many apps now do reasonably well. It is in-the-moment guidance: adapting a video recipe to this cook's kitchen and answering their questions while the pan is hot.

## Scope and method
The research covers home cooks following recipe videos on YouTube (long-form and Shorts), Instagram Reels, TikTok and Facebook. It looks at every step from first seeing a video to eating the result.
Source type

What was used

Why it matters

Reddit threads (indirect)

r/Cooking, r/AskReddit and r/ididnthaveeggs threads, as quoted in BuzzFeed, Bored Panda, Mashed and others

The largest pool of first-hand complaints

Cooking and tech forums

Food52 Hotline, Straight Dope, MetaFilter, Hungry Onion, AmazingRibs, Lemmy, CodeProject

Long-form venting, specific examples

Builder posts

About 12 Product Hunt and Indie Hackers launches for reel-to-recipe and hands-free apps

Builders state the pain they had themselves; a strong signal of what is felt most

App reviews

ReciMe, Honeydew, Instagram video-control browser extensions

Where today's fixes still fail

Academic studies

CHI 2021 (voice navigation of how-to videos), arXiv 2023 (voice assistants for cooking), Food Protection Trends 2026, British Food Journal 2023, accessibility research

Observed behaviour, not just opinion

Industry surveys and journalism

Morning Consult, Instacart, HelloFresh, Good Housekeeping, Fortune, Bloomberg, Futurism

Scale and trend data

India-specific writing

Madhu Menon's Substack, a guide to following Hebbars Kitchen videos, andaaz essays

The Indian context, which most English-language sources miss

Limits to keep in mind
Reddit blocked direct access from both the fetch tool and the browser. Reddit evidence here comes through articles that quote the threads, not from reading them directly. A manual pass through r/Cooking, r/IndianFood and r/EatCheapAndHealthy would strengthen this.
YouTube and Instagram comment sections can't be read at scale without a logged-in scraper. Comment-level patterns are inferred from creator automation vendors and the apps built around them.
One "study" found during research (a FishDog page on weeknight cooking content) turned out to use synthetic AI personas. It is excluded as evidence.
Most survey data is US-centric. Indian user behaviour is under-documented and is a hypothesis to test (see the last section).

## The journey from reel to plate
Friction shows up at every one of eight stages, and it compounds: someone who fights through a link-in-bio and a vague ingredient list arrives at the stove already low on patience. The stages also happen in different places, often days apart: the sofa, the shop, the kitchen.
#

Stage

Where and when

What breaks

Pain IDs (next section)

1

Discover

Sofa, scrolling

Can't tell a tested recipe from a content-farm, rage-bait or AI one

P8, P9

2

Capture

Sofa

Recipe not in the video; hidden behind comments, a link in bio or a DM keyword

P1

3

Retrieve and decide

Days later, "what's for dinner?"

Saved folder is a graveyard; no search by ingredient or time; many versions of the same dish to compare by hand

P2, P13

4

Plan and shop

Shop or grocery app

Have to scrub the video again for an ingredient list; local items differ

P1, P7

5

Set up

Kitchen

Ingredient list missing, so no mise en place; quantities are unclear

P4

6

Cook

Stove, hands dirty

Pause, rewind, screen sleeps; time compressed; heat and doneness cues missing; no checkpoints to tell if I'm on track

P3, P5, P6

7

Adapt and recover

Mid-cook

No substitute, wrong pan, too salty: nobody to ask

P7, P10

8

Evaluate and learn

At the table

Dish differs from the video and the cook can't diagnose why; confidence drops

P5, P6, P8

Stages 1–3 are well served by the platforms, and stage 2 by a wave of extractor apps. Stages 5–8, where the cooking actually happens, are where people are most alone.

## Pain points in detail
Thirteen distinct pains came up. Points from your own user research are marked "From your user research"; the rest is desk research. Each one below has the evidence, the root cause and a severity: High means it stops people cooking or ruins the dish, Medium means it adds real friction or costs ingredients, Low means an irritant.

### P1. The recipe is trapped inside the video (High)
What people say. Measurements flash by too fast or never appear, and ingredients are hinted at rather than listed (Her Campus). One maker describes squinting at a caption saying "recipe in comments" that never is (Recip, Product Hunt). Another describes taking 10+ screenshots of one reel and losing them among 500 others (Recibook). A Bangladeshi writer describes grabbing pen and paper, only to find no ingredient was ever named (Daily Star).
The engagement funnel makes it worse. Food creators get 300–1,000+ "recipe please" comments on a single reel (ReplyRush). That pushed the industry to comment-a-keyword DM automation, which sends a link to the creator's blog (Fast Company). Some vendors put an email gate in front of the recipe (CreatorFlow). The recipe is now a lead magnet, and its friction is deliberate.
Root cause. Creators earn from blog ad views, email lists and comment counts, so holding the recipe back pays. Instagram's limit on links in captions adds to it.

### P2. The saved-folder graveyard (High)
What people say. "Graveyard" appears again and again. Makers report "200+ saves, maybe 5 actually made" (Kooking) and "hundreds of cooking reels, zero cooked" (Recip). The saved folder is chronological, has no search, and can't show what the saved recipes need (Cooklang). Instagram's feed also refreshes on its own and can drop a reel before the user saves it (AndroidExperto).
Why it matters. The intent to cook forms on the sofa, while the decision happens at 6 pm in front of the fridge. Nothing connects the two. A Pinterest study found people pin healthy recipes but more often cook unhealthy ones (Medical Xpress). Saving is aspirational; cooking is practical.
Root cause. Saving is a feature built to drive engagement, not retrieval. The platforms gain when you watch again, not when you cook.

### P3. Controlling the video while cooking (High, most frequently cited)
What people say. Pause, rewind, play, miss it, rewind again (Indie Hackers). YouTube won't stop unless you touch the screen (Skillet, Product Hunt). With dough-covered hands, people use their elbows (Digital Trends). Instagram Reels long had no native scrub bar; users installed browser extensions to get one, and a reviewer called its absence "unthinkable" (Chrome Web Store). Screens go dark mid-step while hands are covered in raw chicken (AOL/Allrecipes). Short reels loop: you re-watch the whole thing to catch one step.
Research backs it. A CHI 2021 study found people doing physical tasks keep returning to the same spot to match the video to their own pace. Commands like "go back 30 seconds" were tiring because users had to remember timestamps (RubySlippers, KAIST). Navigating by content keyword ("go to where the cream goes in") cut frustration and effort significantly.
From your user research. Two findings sharpen this. People understand the video on the first watch but forget the details (amounts, callouts, the order of steps) by the time they reach the stove. So the rewinding isn't carelessness; it comes from the gap between watching and doing. And when they rewind, they can't find the exact moment, so finding one callout eats minutes. This matches the CHI finding that people want to jump by content, not by timestamp.
Root cause. A video is a linear, time-indexed medium. A cook needs a random-access, step-indexed one, and video players are built for watching.

### P4. Vague, inconsistent or wrong quantities (High)
What people say.
"A pinch", "a knob", "a splash" and "to taste" frustrate beginners. Google searches for "how much is a pinch of salt" rose 48% in a year (Public Sector Catering).
Heaped vs level spoons. A heaped tablespoon of chilli powder can hold 2–2.5x a level one. A popular Indian YouTube channel's video visibly used far more than its stated "1 tbsp" (Madhu Menon).
Saying vs doing. A chef said "2 tablespoons of oil" and poured in about four (same source).
Video vs written recipe. A Food52 user found 12 oz of butter in the video and 10 oz in the written recipe (Food52 Hotline).
Unit confusion. An Indian cup is about 200 ml and a US cup 240 ml (EatHealthy365). Grams vs cups and metric vs imperial are recurring Reddit fights.
Natural variation. Garlic cloves can differ in size five-fold, and chilli heat varies batch to batch (Madhu Menon).
The India angle. Home cooking in India runs on andaaz, judging by eye and taste. Many people learned from a parent who said "apne andaaze se daalo", add by your own judgement (Memoirs of a Cook). Creators carry that over, which works for experienced cooks and fails beginners, bachelors and people cooking a regional dish they didn't grow up with.
Root cause. Quantities aren't visible in a video. Creators eyeball them, and nobody checks the spoken amount against the poured amount or the caption.

### P5. Time compression and editing that misleads (High)
What people say. On r/AskReddit's chef thread, a top answer said no "10-minute meal" takes 10 minutes; maybe 30 (BuzzFeed). Caramelised onions are the classic example: recipes say 5–10 minutes, real caramelisation takes 30–60 (Slate, Food52). Fast Indian channels compress a 20-minute process into about 2 minutes. A guide for Hebbars Kitchen viewers says onion browning for a rich gravy needs 10–15 minutes, though the video shows it in seconds (EatHealthy365). Sped-up knife work also teaches unsafe technique (the same BuzzFeed thread).
From your user research. The video runs 5 minutes; the cooking takes 20. The cook can't play along in real time, keeps falling out of sync and has to hunt for where they are. Reels make it worse: at 30–60 seconds they're too short to show the method at all, only the highlights. Stated times don't hold either. x minutes for dhokla may not give the same result, depending on the batter, the mix and the flame.
Implication. Time is a proxy. The real instruction is the end state ("until a toothpick comes out clean"), with time as a rough range.
Root cause. Short-form rewards pace. Real time is "boring", so it gets cut, and the viewer's sense of the effort is set by the edit, not the stove.

### P6. Missing cues, and no way to tell if I'm on track (High)
What people say. "Medium flame" means different things on PNG vs LPG, induction or electric; one cook's timings broke after switching to piped gas (Madhu Menon). A wider pan reduces liquid faster than in the video. Viewers can't smell spices toasting or hear mustard seeds splutter (EatHealthy365). A common question is why the dish looks different from the video: heat, pan size and ingredient strength are the usual causes (same source).
From your user research. Ovens and microwaves vary by brand, mode (convection, grill, OTG) and setting, so a stated temperature and time rarely carry over. The strongest finding here: cooks don't know whether they're doing it right while cooking. They find out at the end, when the dish doesn't look like the video. There are no checkpoints ("at this stage it should look like this") to catch a mistake while it can still be fixed.
Root cause. Video carries sight but not heat, smell, texture or sound in a useful form. The cues experienced cooks use ("until the oil separates", "until it smells nutty") are rarely spelled out because the creator doesn't notice using them.

### P7. The recipe doesn't fit my kitchen (Medium–High)
What people say. People find they're out of half the ingredients and turn to questionable substitutes, wondering if soy sauce can stand in for fish sauce (Daily Star). Substitutions are a common wish for cooking-channel content (Lemmy). Specialty gadgets put people off; costly one-use ingredients are a reason not to cook (Yahoo, under P8). Scaling servings up or down is a staple feature of every extractor app because videos rarely state yield.
India angle. Global reels assume an oven, cream cheese, heavy cream or a stand mixer. Indian reels assume a pressure cooker and its whistles, which global cooks don't know. Regional ingredient names (curry leaves vs kadi patta, kasuri methi) and brand-specific masalas add to it.
From your user research. International recipes need translating to the Indian kitchen: ingredients, substitutes and method. Instructions written for an electric stove don't map to a gas flame. Unfamiliarity also multiplies every other pain. In a familiar cuisine, cooks fill the gaps from experience. In a new one, they're unsure of ingredients, substitutes and method, and can't follow it on the first watch.
Root cause. One video serves millions of kitchens. The cost of adapting falls entirely on the viewer, at the worst time: mid-cook.

### P8. Recipes that don't work at all (High, and growing)
What people say. Good Housekeeping's recipe editor says viral recipes are made to be satisfying to watch, not necessarily successful to cook (Good Housekeeping via AOL). A writer failed at over a dozen Instagram recipes, citing costly ingredients and videos too short to show the process (Yahoo). A tester found most viral vegan TikTok recipes of 2024 weren't worth the grocery run (VegOut).
Three layers of "fake".
Content farms. Food scientist Ann Reardon has debunked 5-Minute Crafts, So Yummy, Blossom and others for years. One producer told her whether the recipes worked was never their concern (MetaFilter). 5-Minute Crafts has over 24 billion views (MIT Technology Review).
Rage-bait. Gross or absurd combinations go viral because outrage drives engagement (Spokesman-Review).
AI slop, the fastest-growing layer. Researchers traced about 2,100 AI recipe sites posing as real home cooks (The Cool Down / Futurism). 22 independent creators told Bloomberg AI recipes are costing cooks time and money (Fortune). A YouTube channel drew millions of views with AI-generated "Black family" recipes (NBC). A reporter who cooked an all-AI TikTok recipe got a melted blob (Futurism).
From your user research. Cooks report seeing many AI-generated cooking videos where the dish shown doesn't match what the recipe produces. So this trend has already reached ordinary users, not only food writers, and it is eroding trust.
The real cost is trust. Reardon describes the shift as going from everybody trusting everything to everybody distrusting everything (TMA). The cook pays twice: wasted ingredients, then lost confidence. Reardon has recounted a viewer whose mum said she couldn't cook after a hack failed (MIT Technology Review).
Root cause. Platforms reward watch time and shares; whether the recipe works is never measured. AI has pushed the cost of making a plausible-looking recipe video close to zero.

### P9. Food safety and health misinformation (Medium for frequency, High for consequence)
Evidence. In 2026, 76 of 100 TikTok videos on washing produce and checking meat doneness contradicted government food-safety guidance (Food Protection Trends). A study of YouTube recipe videos found food-safety messages were largely missing (British Food Journal). Washing raw chicken, undercooked meat and "healthy" claims without basis are recurring flags. One AI recipe page stated a wrong safe temperature for chicken (Defector).
Root cause. Safety steps are invisible and "slow", so they're cut. Viewers have no signal of whether a creator is qualified.

### P10. No one to ask mid-cook (Medium–High)
What people ask. An arXiv study watched 12 people cook with a voice assistant. Their questions fell into amounts and substitutions, times and temperatures, equipment swaps, cooking terms ("deglaze"), technique and doneness, and planning ("when do I preheat?") (arXiv 2306.09992). A video can't answer any of them. YouTube comments are the only channel, and creators answer late, if ever.
Root cause. Video is one-way. The cook's questions depend on their own context, which the creator can't foresee.

### P11. Bloat: intros, sponsors and ads (Medium, YouTube-specific)
What people say. One forum user counted 150 seconds of ads on an 8-minute bread video, about 31% (Hungry Onion). BBQ forum members say many channels became long ads dressed as cooking videos (BBQ Brethren). Users skip videos over 6–8 minutes because they're mostly talk (CS Monitor). Background music in place of narration bothers others, who want to listen while doing something else (CodeProject).
Root cause. Ad formats favour longer videos; sponsorships need airtime. This is the video version of the food blog's life story before the recipe.

### P12. Accessibility (Low for frequency, High for those affected)
Blind and low-vision cooks find visual-only recipe videos hard to follow. In one study, a video-to-voice coaching prototype cut their errors by 58.5% (Vid2Coach, arXiv). Music-only videos with on-screen text shut out these cooks entirely. Older and less literate users face a similar gap with text-heavy captions.

### P13. Many recipes for one dish, no way to compare them (Medium–High)
From your user research. Search any dish and you get dozens of versions. Cooks open several, cross-reference them and pick the best parts of each: one version's masala ratio, another's technique. This happens by hand, across tabs and videos, and the merged version lives only in their head. None of the desk sources framed it this way, so it is a new finding from your research.
Root cause. Platforms show recipes one at a time, ranked by engagement. Nothing compares versions side by side or shows where they agree and where they differ.

## Root causes: the analysis layer
The thirteen pains reduce to five structural forces. Fixing a symptom (another extractor app) without addressing the force behind it leaves most of the pain in place.

### 1. Two jobs, one format
A recipe video does two jobs that want opposite designs. Discovery wants speed, beauty, emotion and a payoff shot; the 60-second reel is excellent at it. Execution wants completeness, slowness, random access, exact numbers and room for error. One Indie Hackers commenter put it plainly: discovery and following a recipe need very different formats. Every platform optimises for discovery because that is where the attention and the ads are. Execution is left to the viewer.

### 2. Incentives reward watching, not cooking
No platform measures whether a recipe was cooked or worked. Creators are paid in views, comments, saves, blog traffic and email sign-ups, so each of these pains is, in a sense, working as designed:
holding back the recipe drives comments and blog visits (P1)
hoarding saves inflates engagement (P2)
cutting real time makes a video "snappier" (P5)
rage-bait and impossible hacks get shared (P8)
ads and sponsor reads need runtime (P11)
The cook's success is an externality. That is also why the gap persists: the party that would gain most from fixing it (the cook) has no lever, and the parties with levers (platforms, creators) aren't paid for it.

### 3. Tacit knowledge doesn't fit on screen
Cooking runs on judgement: when the oil is hot enough, what "medium" means on this stove, how thick is thick. Experts don't notice they use it, so they don't say it. Video looks like it transfers this knowledge, but heat, smell, sound and texture don't come through. In Indian cooking andaaz is the whole method, so the gap is widest there: the video shows the result of judgement, not the judgement.

### 4. Recipes are written for one kitchen and cooked in a million
Every viewer differs in stove, pan, ingredient brands and freshness, pantry, servings, diet, skill and patience. A recipe is a point solution; each cook needs a translation. Today that translation happens in the cook's head, mid-cook, under time pressure. That is exactly when people are least able to do it, and when an error costs the most.

### 5. Trust signals have collapsed
In print, a cookbook's publisher and test kitchen were the quality signal. On social, the signals are views and likes, which content farms, bots and AI can now produce at almost no cost. A recipe that looks real is no longer evidence that anyone cooked it. Comments, the traditional check, are polluted by bots and "recipe pls" funnels.

### What the forces imply
Extraction is necessary but not enough. Turning a video into text solves P1, part of P2 and part of P3, about a third of the pain. Quantities that were never stated (P4), compressed time (P5) and missing cues (P6) aren't in the video to extract. They have to be inferred, checked or added.
The highest-value moment is mid-cook, and nobody serves it. Cooks' questions are contextual ("I have a smaller pan", "it looks too runny") and urgent. That is a conversational, multimodal problem, not a content problem.
Verification is becoming a product. As AI floods the feed, "someone actually cooked this, and here is what happened" becomes scarce and valuable. Cook-and-report data, like photos of results, tweaks and failure notes, could be a trust layer no platform currently provides.
The Indian market is a sharper case of every force. Andaaz defaults, stove-type variation (PNG vs LPG vs induction), pressure-cooker whistles, regional languages and a large population of first-time cooks living away from home all make the gap wider.

## Existing solutions and where they fall short
The market has crowded onto capture and storage (P1, P2). Mid-cook guidance, adaptation and trust are still close to empty.
Category

Examples

What it solves

Where it falls short

Reel-to-recipe extractors

ReciMe, Honeydew, ReelRecipes, Recip, Cook Paddy, CutRecipe, Yori, Plately

P1, part of P2: ingredients and steps as text, scaling, shopping lists

Can't recover what was never said (P4). A month-long review found ReciMe gets about 90% of the way, leaving users to fill in missing measurements. Reviews cite missing method steps, failed imports, bugs after updates and the free-then-subscription switch (JustUseApp, MWM). A dozen near-identical apps means little to tell them apart.

Hands-free cook modes

YellChef, StepChef, QuickDish, Honeydew's wink control, keep-screen-on toggles

P3: next step and timers without touching the screen

Work on text, not the original video, so the visual cue is lost. Voice is unreliable from across a noisy kitchen (Food52).

General voice assistants

Alexa, Google Assistant

Timers, conversions

An arXiv study found 9 failure modes, including losing the big picture, dropping key details, poor listening and no visual skimming (arXiv).

Platform features

YouTube chapters and timestamps, Instagram saved collections

Some navigation and organisation

Depend on the creator; no step mode, no ingredient view, no search by ingredient.

Video-control add-ons

Instagram scrubber extensions, SponsorBlock

P3, P11 on desktop

Desktop only, where few people cook; reviews report muting and other bugs.

Trust and debunking

Ann Reardon / How To Cook That, test-kitchen media (Good Housekeeping, NYT Cooking)

P8 for people who seek them out

Manual and one-off; no signal at the point of discovery.

Research prototypes

RubySlippers (keyword voice navigation), Vid2Coach (video-to-voice coaching)

P3, P10, P12

Not productised. Both showed strong results: lower frustration, and 58.5% fewer errors for blind cooks.

The white space. Nothing in the market combines three things at once: (a) the original video, cut into steps, (b) a structured recipe with quantities checked against what was shown, and (c) a conversational assistant that knows this cook's kitchen and answers mid-cook. The research prototypes suggest the combination works.

## Opportunity map: ranked unmet needs
The highest-value needs sit in the kitchen, not on the sofa. Each need is scored 1–5 on how often it hurts (frequency), how badly (severity) and how poorly today's tools meet it (gap). The ranking is my judgement from the evidence above, not a measured result; treat it as a starting hypothesis.
Rank

Unmet need

Pains

Frequency

Severity

Gap

Total (of 15)

1

Answer my question mid-cook, for my kitchen ("no cream, small pan, looks runny")

P7, P10, P6

5

4

5

14

2

Step-by-step mode that keeps the video clip for each step, hands-free

P3, P5, P6

5

4

4

13

3

Real quantities: fill in unstated amounts, flag say-vs-pour mismatches, convert units and spoons

P4

5

4

4

13

4

Am I on track? A checkpoint per step (what it should look like now), real total time and sensory cues ("until oil separates, about 8 min on medium LPG")

P5, P6

4

4

4

12

5

Trust signal before I cook: has anyone actually made this, and how did it go?

P8, P9

4

4

4

12

6

Adapt to my pantry, diet, servings and equipment before I shop

P7

4

3

3

10

7

Bring saved reels back at decision time, searchable by what I have and how long I've got

P2

5

3

2

10

8

Get the recipe out of the reel (no comments, link in bio or DM)

P1

5

3

1

9

9

Safety flags: undercooked meat, washing chicken, unsafe hacks

P9

2

5

4

11*

10

Strip intros, sponsors and ads

P11

3

2

2

7

11

Non-visual, voice-first coaching

P12

1

5

4

10*

12

Compare versions of a dish side by side and merge the best parts into one recipe

P13

3

3

5

11

*Ranks 9 and 11 score high on consequence but serve fewer occasions; they work better as built-in safeguards inside 1–5 than as products of their own.
How to read it. Rank 8, getting the recipe out, is the most crowded space and the least defensible. Ranks 1–4 together describe one product: a cooking copilot grounded in the source video. Rank 12 is new from your research and fully unserved; it sits naturally before cooking, as the copilot's way in. Rank 5 is a separate, network-effect play (cook-and-report data) that would protect the copilot as AI-generated recipes grow.

## Hypotheses to validate next
The desk research is strong on what hurts and weak on how much, and especially thin for India. These are the claims worth testing first, each with a quick way to test it.
#

Hypothesis

Quick test

H1

Fewer than 5% of saved recipe reels are ever cooked

Ask 20–30 people to screenshot their saved-reels count and recall what they cooked in the last month

H2

Mid-cook questions, not capture, are the moment cooks most often give up or improvise badly

Contextual inquiry: watch 8–10 people cook a dish from a reel they chose; log every pause, rewind, question and deviation

H3

In India, unstated quantities and heat level (PNG/LPG/induction) cause more failures than missing ingredients

Same sessions, split by cuisine; tag each failure by cause

H4

Cooks would trust a recipe more if they saw others' cooked results and tweaks than if they saw views or likes

Show the same recipe with three trust signals; measure intent to cook

H5

A step mode that keeps a short loop of each step beats text-only cook modes on errors and confidence

A/B prototype: text-only steps vs text plus a 5–10 second clip per step

H6

Bachelors and first-time cooks living away from home in metros are the sharpest-pain segment in India

Screener survey across segments: cooking frequency, reel use, failure rate, willingness to pay

H7

Willingness to pay is low for capture and higher for "guaranteed to work" outcomes

Price-test landing pages: an organiser vs a copilot that guarantees the dish

Primary research still worth doing. A manual pass through r/Cooking, r/IndianFood, r/EatCheapAndHealthy and r/AskCulinary (blocked from here). Scrape the comments on 20–30 top Indian and global recipe reels and Shorts, then code the questions by type. Hindi and regional-language YouTube comments under channels like Nisha Madhulika and Kabita's Kitchen are likely to surface P4 and P6 in Indian terms.

## Sources
Studies
RubySlippers: content-based voice navigation for how-to videos, CHI 2021
Rewriting recipes for voice assistants: 12 home cooks, arXiv 2023
Food safety information in TikTok food-handling videos, Food Protection Trends 2026
Food safety communication in YouTube video recipes, British Food Journal 2023
Vid2Coach: video-to-voice coaching for blind cooks, arXiv
Pinterest users pin healthy recipes but cook unhealthy ones, Medical Xpress 2021
Morning Consult: food influencer recipes and parents, 2024
Instacart home cooking survey, 2025
Forums and first-hand accounts
Indie Hackers: have recipes become difficult to consume?
BuzzFeed: r/AskReddit chefs on cooking myths · BuzzFeed: Reddit recipe pet peeves
Food52 Hotline: video vs written recipe discrepancy · Food52 Hotline: lost while cooking, wet hands
Hungry Onion: YouTube ads in food videos · BBQ Brethren: channels as long ads
Daily Star: from cooking video to kitchen disaster
Yahoo: failing a dozen Instagram recipes
Lemmy: what people want from cooking channels
India context
Madhu Menon: "2 cloves of garlic"
How to follow a Hebbars Kitchen recipe
Learning to cook intuitively (andaaz)
Trust, fakes and AI slop
Good Housekeeping: red flags in viral recipes
MIT Technology Review: Ann Reardon and 5-Minute Crafts · MetaFilter: recipe hacks as fake news
Fortune: AI recipe slop and food creators · The Cool Down: 2,100 AI recipe sites · Futurism: cooking AI recipes · NBC: AI-generated recipe channel
Creator funnels and platforms
Fast Company: comment-to-DM on Instagram · ReplyRush: recipe request volumes
Chrome Web Store: Instagram video controls reviews
Products and builder posts
Recip · Kooking · Recibook · Skillet · Yori Recipe
ReciMe review, WhistleOut · ReciMe user reviews, JustUseApp · Honeydew
