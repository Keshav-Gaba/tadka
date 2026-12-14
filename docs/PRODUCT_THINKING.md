# Tadka: Product Rationale

From problem to MVP: problem framing, target users, prioritisation, solution design and scope. The one-page write-up is in [WRITEUP.md](WRITEUP.md).

---

## 1. Problem framing

**Why cooking from a recipe video is painful:** one format is asked to do two jobs. Recipe videos are optimised to be discovered and watched. Cooking needs a slow, complete reference that can be followed with wet hands.

| Built for watching | Needed at the stove |
|---|---|
| 60 seconds, fast cuts, music | One step at a time, at the cook's pace |
| Amounts said once, or never | Every amount, in units the cook owns |
| 12 minutes of browning cut to 3 seconds | Real timings and a visible sign of "done" |
| The creator's kitchen, oven and servings | The cook's kitchen, stove and family size |
| Comments, if something goes wrong | Help in the moment, while the pan is hot |

**Core insight.** Converting a video into a written recipe is a solved, crowded problem. The unsolved moment is mid-cook: *"Is this right, and what do I do if it isn't?"* Real timings, doneness cues and missing amounts are not in the video to be extracted. They have to be inferred and delivered at the stove.

## 2. Objective and success metrics

| | |
|---|---|
| **Objective** | Get home cooks from a recipe video to a dish that turns out right the first time |
| **North-star metric** | Share of started recipes that reach the final step. Extraction volume measures saving; completion measures cooking |
| **Guardrails** | No invented amounts. No "done" or "safe" verdict on meat, egg or pressure-cooker food. AI cost under US$0.05 per recipe |
| **Constraints** | Link in, followable recipe out. Must work on unseen videos within a $20 AI budget |

## 3. Research approach

| Method | Coverage |
|---|---|
| Desk research | Cooking forums, Reddit threads (via mirrors), Blind, first-person articles; Meta and Cookpad surveys |
| User interviews | 9 home cooks who cook regularly from YouTube and Instagram |
| Competitive review | 9 products: ReciMe, Honeydew, Pestle, Snagbite, Sous, Cheftory, SideChef, YouTube Ask, ChefPerfect |

**Key findings from 9 interviews** (mapped to the problem themes in section 6)
1. Details are forgotten between watching the video and reaching the stove (themes 3 and 4).
2. Rewinding rarely finds the moment that's needed (theme 4).
3. Nothing signals mid-cook whether the dish is on track (theme 5).
4. International recipes are translated to an Indian kitchen mentally, with no support (theme 3).

## 4. Target users

**Segments identified (6):** students and first-jobbers; family cooks; weekend hobbyists; people away from home recreating family food; fitness-focused cooks; and "reel savers", a behaviour that cuts across all segments.

**Target segment: the family cook**, who runs a household's daily meals.
- **Highest video reliance.** 66% of Indian working professionals cook their own everyday meals (Cookpad); 85% of Indian women use Reels daily (Meta, 2026).
- **Highest cost of failure.** They cook for others.
- **Strategic fit.** The household is where a health and nutrition layer matters most.

**Primary personas:** the two family cooks who depend on video recipes.

| | **New household cook** | **Inspired home cook** |
|---|---|---|
| **Profile** | 24 to 32. Newly married, newly moved to a metro, a new parent, or the hired cook left. Works full time | 35 to 50, metro. 10+ years cooking for the family. 300+ food reels saved |
| **Kitchen** | Gas stove, pressure cooker, no oven | Gas stove, often an OTG |
| **Job to be done** | Make tonight's dish work, often in front of family | Try something new on guests without the risk |
| **Key struggles** | Judging doneness; "andaaz" amounts; re-finding a step; screen sleeping | Recipe hidden behind "comment for recipe"; cups and ounces for 2; unavailable ingredients; unfamiliar cuisines |
| **Current workaround** | Calls family, searches online, or orders in | Screenshots, notes, multiple tabs, mental maths |
| **Core need** | One trusted version, real amounts, a signal at every step, help on demand | The recipe adapted to their kitchen, with cues for an unfamiliar cuisine |

**Deprioritised:** the routine daily cook (wants speed and variety, not guidance) and the household manager who hands recipes to a hired cook (no supporting evidence yet).

**One product, two personas.** The new cook needs guidance to learn; the inspired cook needs it to adapt. The difference is the depth of coaching, handled by a single setting ("New to cooking" / "I cook often") rather than two products.

## 5. User journey

| Stage | Cook's action | Breakdown |
|---|---|---|
| **Find** | Searches a dish, or scrolls and saves reels | Twenty versions of one dish; tested and AI-made recipes look alike |
| **Capture** | Extracts the recipe, plans servings, shops | Recipe "in the comments" or "link in bio"; amounts only spoken; servings don't match |
| **Set up** | Props up the phone, starts prep | No ingredient list, so nothing is ready when the pan is hot; screen sleeps |
| **Cook** | Follows the video step by step | Rewinding with messy hands; onions take 12 minutes, not 2; no doneness signal |
| **Recover** | Corrects what went wrong | Too salty, no cream, wrong pan, and no one to ask |
| **Finish** | Serves and evaluates | Unclear why it looks different; fixes forgotten next time |

**Lowest point for both personas: set up, cook and recover, all at the stove.** Scope starts at Capture, since the brief begins with a pasted link.

## 6. Problem themes

Findings were consolidated into five themes, ordered along the journey. The same five themes carry through prioritisation and solution design.

| # | Theme | Description |
|---|---|---|
| 1 | **Recipe locked in the video** | Text sits behind captions, comments, blog links and long intros. Saved reels accumulate and are rarely cooked |
| 2 | **Low trust in the source** | Dozens of versions per dish; a rising share of AI-made and content-farm recipes; frequent unsafe food-handling advice |
| 3 | **Recipe not written for this kitchen** | Vague amounts ("a pinch", "andaaz se"); cups and ounces; ovens and ingredients the cook lacks; wrong servings |
| 4 | **Video unusable at the stove** | Pausing and rewinding with dirty hands; screen sleeps; no way back to a specific moment |
| 5 | **No feedback or help mid-cook** | Editing hides real timings; heat, smell and texture don't transmit; errors surface only at the end; no one to ask |

## 7. Prioritisation

**Method.** Each problem scored 1 to 5 on severity, frequency for the new cook, frequency for the inspired cook, and gap in existing products (maximum 20). Scoring each persona separately rewards problems that both share, which a single product needs.

| Theme | Problem | Score | Tier |
|---|---|---|---|
| 5. No feedback or help mid-cook | No doneness cues | **19** | **Core** |
| | No one to ask mid-cook | **18** | **Core** |
| | Real timings hidden by editing | 15 | Solved within core |
| 4. Video unusable at the stove | Controlling and re-finding the video | **17** | **Core** |
| 3. Recipe not written for this kitchen | Vague amounts | **16** | **Core** |
| | Units, servings, ingredients, equipment | 15 | Solved within core |
| 2. Low trust in the source | Comparing many versions | 16 | Later: pre-cook, and acute for one persona only |
| | Recipes that don't work | 15 | Partial: honest amounts, completeness note |
| | Unsafe advice | 12 | Safeguard: rule-based safety lines |
| 1. Recipe locked in the video | Extraction; saved-reel backlog | 12 | Table stakes: widely solved |

**Tie-break.** Vague amounts and version comparison both score 16. Amounts rank as core because they hit both personas at the stove; comparison happens before cooking and is acute for the inspired cook only.

**Conclusion.** All four core problems occur at the stove, affect both personas, and are unserved by current products. Together they define the product: **a stove-side guide built on the video the cook already chose.**

## 8. Competitive landscape

| Category | Examples | Gap | Theme left open |
|---|---|---|---|
| Video or reel to written recipe | ReciMe, Honeydew, Pestle, Snagbite | Support ends once the recipe is saved | 3, 4, 5 |
| Steps synced to video | Sous, Cheftory | No signal of what "done" looks like | 5 |
| Voice control | Several of the above | Unreliable on iPhone, in loud kitchens and in Hinglish | 4 |
| Q&A over a video | YouTube Ask (free, Hindi) | Not aware of the cook's current step | 5 |

**White space:** no product offers per-step checkpoints, a step-aware assistant, or adaptation to an Indian kitchen.

## 9. Solution design

Multiple options were evaluated per theme before selection.

| Theme | Options evaluated | Selected approach | Rationale |
|---|---|---|---|
| **5. No feedback or help mid-cook** | Per-step checkpoint; pan photo check; live camera; human experts | **Checkpoint on every step** (look, smell, sound, realistic gas-stove time) beside the clip of that moment. **Pre-written fixes** for the 2 to 3 likely failures per step. **Step-aware Ask** with optional pan photo | Fixes work offline and cost nothing at the stove; Ask covers the long tail. Live camera too costly; human help too slow |
| **4. Video unusable at the stove** | Looping clip per step; voice control; read-aloud | **One step per screen, own clip on loop,** large tap targets, swipe, screen kept awake, timers | Loop removes most need to touch the phone. Voice is weak on iPhone and in noisy kitchens |
| **3. Recipe not written for this kitchen** | Source label on every amount; estimates for missing amounts; full kitchen profile | **"Estimated" tag only where the video gave no amount;** servings scaled in katori and spoons; Indian swaps; gas stove assumed | Per-amount labels added noise for beginners. A kitchen profile would multiply checkpoint error |
| **2. Low trust in the source** | Version comparison; trust scores; safety rules | **Rule-based safety lines** (never model-generated); **"Before you start" note** when the video omits the recipe | Comparison deferred: happens before cooking, for one persona |
| **1. Recipe locked in the video** | Read the video only; read the description first | **Description first, then one video pass** | Cheaper, and rejects non-recipes before any video cost |

## 10. MVP scope

**Feature scoring.** 23 ideas scored out of 100; cut-off at 75.

| Criterion | Weight |
|---|---|
| Impact on core problems | 30% |
| Reliability on unseen videos | 25% |
| Differentiation | 20% |
| AI cost | 15% |
| Value to both personas | 10% |

**Above the cut-off:** step checkpoints (92), pre-written fixes (90), honest amounts (88), step-aware Ask (85), clip on loop (81), Indian units and servings (80), steps linked to video (78), prep checklist (76), safety lines (75).

**Included by judgement:** recipe extraction (foundation for everything), timers (near-zero cost), Indian swaps (half of the inspired cook's need).

**Experience: three screens that follow the cook**

| Screen | Purpose | Contents | Themes |
|---|---|---|---|
| **Recipe** | Make it fit | Ingredients with honest amounts, servings in katori and spoons, swaps, completeness note | 1, 2, 3 |
| **Get ready** | Never let the stove wait | Prep checklist | 3, 4 |
| **Cook** | Stay on track, recover fast | One step at a time: looping clip, checkpoint, timer, safety line, "Fix a problem", Ask | 2, 4, 5 |

**Out of scope, by design**

| Feature | Reason |
|---|---|
| Voice control | Weak on iPhone and in noisy kitchens; already offered by competitors |
| Instagram | Video reachable from a server for 1 reel in 5. Without the video, no clips or checkpoints, which are the product |
| Saving, version comparison, grocery lists | Happen away from the stove; require accounts |
| Live camera, human experts | Too costly or too slow for launch |

## 11. Risks and validation plan

| Theme | Assumption | Risk if wrong | Validation or mitigation |
|---|---|---|---|
| 5 | Beginners trust a written checkpoint | Cook follows the video's timing instead | Observe 5 new cooks on one dish |
| 5 | Checkpoints hold up on unseen videos | A wrong cue breaks trust at the worst moment | Human-score checkpoints against the source on 20 new recipes |
| 4 | A clip per step outperforms text alone | Extra load without fewer mistakes | A/B completion rate with and without clips |
| 2 | New cooks want one version, not a comparison | Users leave to compare elsewhere | Interviews; track Ask questions about alternatives |
| All | Gemini keeps reading YouTube URLs through one provider | Core pipeline stops | Provider fallback via OpenRouter; transcript-plus-frames path as plan B |

**Post-launch metrics:** completion rate to the last step; steps that trigger "Fix a problem" or Ask (where recipes break); frequency of edits to estimated amounts.
