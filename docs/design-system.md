# Design system

The UI must look like a shipped product, not a prototype. The panel judges product thinking partly through craft. Build the system on **Tailwind CSS + shadcn/ui (Radix primitives) + lucide-react icons**. Put every token below into CSS variables in `globals.css` and the Tailwind theme, and use tokens only: no raw hex values in components.

## 1. Principles (apply them in this order when they conflict)

1. **Glanceable from a metre away.** The phone sits on a counter. Cook-mode text is large, high-contrast and short. One idea per screen.
2. **Hands are messy.** Targets are big and forgiving and sit in the bottom thumb zone. Nothing in Cook mode needs a precise tap, a long press or typing.
3. **Honest by default.** Uncertainty is visible (the estimated tag, completeness notes). Errors say what happened and what to do next.
4. **The video stays close.** The clip is the hero of each step, not a link at the bottom.
5. **Calm, warm, Indian-home feel.** Warm paper neutrals and a saffron accent; food photography and video carry the colour. No gradients-as-decoration, no glassmorphism, no emoji.
6. **Progressive disclosure.** "New to this" shows more; "I cook often" shows less. Sheets hold detail (fixes, Ask) so the step screen stays clean.

## 2. Tokens

### Colour (light, the default)
| Token | Value | Use |
|---|---|---|
| `--bg` | `#FAF7F2` | App background (warm paper) |
| `--surface` | `#FFFFFF` | Cards, sheets |
| `--surface-muted` | `#F3EEE6` | Secondary panels, input fill |
| `--border` | `#E7E0D5` | Hairlines, dividers |
| `--text` | `#1F1A15` | Primary text (16.2:1 on bg) |
| `--text-muted` | `#6B6158` | Secondary text (5.7:1 on bg) |
| `--primary` | `#C2410C` | Primary buttons, active step, links (white text 5.2:1) |
| `--primary-fg` | `#FFFFFF` | Text on primary |
| `--success` / `--success-bg` | `#166534` / `#E8F5EC` | "On track" checkpoint, done ticks (6.4:1) |
| `--estimate` / `--estimate-bg` | `#8A4B00` / `#FDF0D5` | **Estimated** tag, completeness notes (6.0:1) |
| `--danger` / `--danger-bg` | `#B42318` / `#FDECEA` | Safety lines, destructive actions, errors (5.8:1) |
| `--info` / `--info-bg` | `#3730A3` / `#EEF0FF` | Beta label, neutral notices (8.8:1) |

### Colour (dark: follows the system, and is good for night cooking)
| Token | Value |
|---|---|
| `--bg` | `#14110F` |
| `--surface` | `#1E1A17` |
| `--surface-muted` | `#2A2420` |
| `--border` | `#3A322C` |
| `--text` | `#F6F1EA` |
| `--text-muted` | `#B8ADA2` |
| `--primary` / `--primary-fg` | `#F97316` / `#1A0E05` |
| `--success` / `--success-bg` | `#4ADE80` / `#12301C` |
| `--estimate` / `--estimate-bg` | `#FBBF5A` / `#3A2A0F` |
| `--danger` / `--danger-bg` | `#F87171` / `#3B1414` |
| `--info` / `--info-bg` | `#A5B4FC` / `#1E1B3A` |

All pairs above pass WCAG AA (ratios checked). If you add a pair, check it.

### Type
- UI font: **Plus Jakarta Sans** (via `next/font`). Display font for recipe titles only: **Fraunces** (semibold, optical size on). Numbers use `font-variant-numeric: tabular-nums` (amounts, timers).
- Scale (px / line height): 12/16 caption, 14/20 small, 16/24 body, 18/26 body-lg, 22/30 title, 28/34 h2, 36/42 h1.
- **Cook mode:** step text 26/34 (24/32 on narrow screens under 360px), weight 600. Checkpoint text 18/26. Timer digits 32, tabular.
- Maximum line length 60ch in reading views.

### Space, shape, depth, motion
- 4px grid. Common steps: 4, 8, 12, 16, 24, 32, 48.
- Page padding 16 on phones, 24 on tablets and up. Content max width 720 (Recipe and Prep), full-bleed video in Cook.
- Radius: 8 (chips, inputs), 12 (buttons), 16 (cards), 24 (sheets, top corners).
- Elevation: cards use a border, not a shadow. Sheets and the sticky action bar use one soft shadow (`0 -4px 24px rgb(0 0 0 / 0.08)`).
- Motion: 150ms for state changes, 250ms for sheets and step transitions, standard easing. Step change is a short horizontal slide. Everything respects `prefers-reduced-motion` (crossfade instead).
- Touch targets: at least 48x48 everywhere. In Cook mode, **Next is at least 64px tall and spans about 60% of the width**, Back is about 40%, and both sit in a sticky bottom bar clear of the safe area.

## 3. Components (shadcn/ui base, themed with the tokens)

| Component | Notes |
|---|---|
| `Button` | Variants: primary, secondary (surface + border), ghost, destructive. Sizes: md (44), lg (52), xl (64, Cook mode). Icon left, sentence-case label. Loading state shows a spinner and keeps the width. |
| `LinkInput` | Large input (52px) with a paste button, platform icon auto-detected (YouTube / Instagram), inline validation message, and submit with Enter. |
| `ProcessingSteps` | Vertical list of stages with pending / active / done states and a subtle pulse on the active one. Never a bare spinner. Shows elapsed seconds after 10s. |
| `RecipeHeader` | Thumbnail, Fraunces title, creator with a link out, a meta row (total time range, servings, difficulty), and the "Times are for a home gas stove" note. |
| `ServingsStepper` | − / value / + with 48px buttons. Rescales live. |
| `IngredientRow` | Name (with native name), amount in Indian units plus the original in muted text, and an `EstimatedTag` if estimated. Optional swap line ("No heavy cream? Amul fresh cream works; add it off the heat."). |
| `EstimatedTag` | Small pill in estimate colours: "estimated". Tap or hover shows "The video didn't say how much. This is a typical amount." Never a different label. |
| `CompletenessNote` | Estimate-coloured callout listing what's missing, in plain words. |
| `PrepChecklist` | Grouped checkbox list. Whole row is the tap target; ticked rows dim and strike through. Shows a progress count. |
| `StepClip` | 16:9 or 9:16 aware. Loops the step's range, muted and inline. Controls: replay, sound toggle, "show full video". Shows a poster and skeleton while loading. If the recipe has no video clips (for example a caption-only Instagram recipe), shows a quiet placeholder with "Open the original" instead. |
| `CheckpointCard` | Success-tinted card: "You're on track when…", the cue text, a time-and-heat row ("8 to 12 min · medium"), a "Show me" button that seeks the clip, and an optional `SafetyLine` inside. |
| `SafetyLine` | Danger-tinted row with a shield icon. Fixed text from the rules table. |
| `TimerButton` / `TimerTray` | One tap starts the timer. The tray is pinned above the action bar with all running timers (label + remaining). It chimes and vibrates on finish, and the finished timer pulses until dismissed. |
| `FixesSheet` | Bottom sheet titled "What's going wrong?" (opened by the "Fix a problem" button) with 2 or 3 symptom → fix pairs as large tappable rows. "Still stuck? Ask" at the bottom. |
| `AskSheet` | Bottom sheet with chips first ("Too salty", "Too thick", "Don't have an ingredient", "Is this done?") and a text box second. Answers are short and stream in. Shows "Answers use this recipe and step" as a quiet note. |
| `PhotoCheckSheet` (beta) | Camera or file input, an `info` Beta pill, and a result in three states: looks on track / not yet / can't tell. Footer: "This is a guide, not a food-safety check." |
| `ModeToggle` | Segmented control under "Your cooking experience": "New to cooking" / "I cook often". After a pick it collapses to "Guidance: LABEL · Change". |
| `ErrorState` | Icon, plain headline, one sentence of cause, and a primary next action plus a secondary one. Examples in section 5. |
| `Toast` | Short confirmations only ("Timer set for 8 min"). |
| Skeletons | For the Recipe screen while a cache lookup runs. |

## 4. Screen specs (phone first, 390x844 reference)

**Home.** Top: logo wordmark (Fraunces) and a one-line promise: "Cook any recipe video, one step at a time." Then `LinkInput` (autofocus on desktop only). The link is the only input: no upload, no paste-text mode. Then "Try one" with 2 or 3 sample recipe cards (cached). Then a footer note on supported links. No hero illustration bloat.

**Processing.** Video thumbnail (when known), the `ProcessingSteps` list, and a cancel link. If it passes 45s: "Long videos take a little longer. Still working."

**Recipe.** `RecipeHeader` → "Also in this video" chips (if any) → `CompletenessNote` ("Before you start", if any) → `ModeToggle` (collapsed once picked) → "Ingredients" with `ServingsStepper` → `IngredientRow` list → "Steps" preview (numbered titles only) → sticky action bar with one full-width "Let's cook" (or "Continue · Step N" with saved progress).

**Prep.** Title, progress "4 of 11 ready", grouped `PrepChecklist`, and a sticky "Start cooking" button (enabled at any time, never blocked).

**Cook.** Full-height layout. A top bar (step "3 of 9", a thin progress bar, exit) → `StepClip` (about 40% of the height) → step text → this step's ingredients (compact chips with amounts) → `CheckpointCard` → a row of two secondary buttons: "Fix a problem" and "Ask" → `TimerTray` → sticky Back / **Next** bar. Tapping the right 25% of the content area also advances, and swiping works. Wake lock is on while this screen is visible, with a small "Screen stays on" indicator. The last step's Next becomes "Finish".

**Done.** Final checkpoint vs the video's final moment, then "How did it turn out?" with three large choices, "Cook another", and "Share this recipe".

## 5. Microcopy

- Voice: warm, plain and short, like a friend who cooks well. Second person. Sentence case. No exclamation marks except "Done!". No emoji.
- Use the cook's words: "katori", "tsp", "until the oil separates", "2 whistles".
- Checkpoints start with what to see or smell: "Onions are deep golden and the oil starts to separate."
- Error examples:
  - Instagram blocked: "Instagram didn't let us read this Reel. YouTube links work best." → [Try a YouTube link] [See a sample recipe]
  - Instagram not supported (if the spike fails): "We can't read Instagram Reels yet. YouTube links work best." → [Try a YouTube link]
  - Private or deleted: "This video is private or no longer available." → [Try another link]
  - Not a recipe: "This doesn't look like a recipe video." → [Try another link]
  - Recipe not in video: "The video doesn't show the full recipe. The creator may have put it in their bio or comments." → [Cook with what we found] [Try another link]
  - Too long: "This video is over 25 minutes. We can't process it yet." → [Try a shorter video]
  - Budget or rate limit: "We've hit today's limit for new recipes. Cached recipes still work." → [See sample recipes]
  - Unknown: "Something went wrong on our side. Your link is fine." → [Try again]

## 6. Quality checks before calling any UI phase done

- [ ] Playwright screenshots at 390x844 and 1280x800, in light and dark, saved under `docs/screenshots/phase-N/`
- [ ] No raw hex values, no default unstyled controls, no lorem ipsum
- [ ] Every screen has loading, empty and error states designed
- [ ] Keyboard focus visible; all icons have labels; Lighthouse accessibility ≥ 95
- [ ] Cook mode is readable at arm's length (step text ≥ 24px), and Next is ≥ 64px tall
- [ ] Works on Android Chrome and iPhone Safari (wake lock, inline autoplay muted, safe areas)
