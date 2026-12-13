# Start here (for Keshav)

This folder is a ready-to-build repo: it has the instructions, spec, design system, plan and guardrails your terminal Claude needs. You do 7 setup steps once. After that, your loop is: paste a prompt, let it run, paste its status report into the planning thread, and get the next prompt back.

## One-time setup (about 15 minutes)

1. **Check the tools.** In a terminal, run `node -v` (needs 20 or newer), `git --version` and `claude --version`. Install whatever is missing.
2. **Make the repo folder.** Unzip `build-kit.zip`. It creates a folder called `tadka` with hidden files inside (`.claude/`, `.gitignore`, `.env.example`), so keep them. Then:
   ```bash
   cd tadka
   git init -b main
   git add -A
   git commit -m "docs: add build kit (spec, design system, plan, guardrails)"
   ```
3. **Create the GitHub repo** (empty, no README), then push:
   ```bash
   git remote add origin https://github.com/<you>/tadka.git
   git push -u origin main
   ```
   Keep it private while building. You can make it public or share it at submission.
4. **Add the key, outside Claude.** Run `cp .env.example .env.local`, open `.env.local` in a text editor, and paste the OpenRouter key from the brief PDF after `OPENROUTER_API_KEY=`. Never paste the key into any Claude chat, because chat logs are part of your submission. Don't copy the PDF into this folder.
5. **Make a Vercel account** at vercel.com, signing in with GitHub. Claude will walk you through `vercel login` and linking during Phase 0.
6. **Optional, recommended (5 minutes): a YouTube Data API key.** It gives the app the video description (often the exact amounts) and the duration. In Google Cloud Console: create a project, enable "YouTube Data API v3", then Credentials → Create API key. Put it in `.env.local` as `YOUTUBE_API_KEY=`. The app works without it.
7. **Start Claude Code in the folder** with `claude`, then paste the first prompt below.

## The first prompt (paste exactly)

```
You're building the app described in CLAUDE.md, for my Circle Health case interview.

1. Read CLAUDE.md, then every file in docs/ in the order CLAUDE.md lists (skim docs/research/).
2. In 10 lines or fewer, tell me what you understood: the product bet, who it's for, the 4 pillars, what's out, and the biggest risk. Flag anything in the docs that looks contradictory or wrong.
3. Then do Phase 0 from docs/build-plan.md. Write a short plan, then execute it. Commit as you go. Only stop to ask me for things only I can do (vercel login, adding the key in Vercel, opening a page on my phone, picking reels for the Instagram spike).
4. When Phase 0 is done, update docs/BUILD_LOG.md, print the STATUS REPORT exactly in the format in docs/build-plan.md, and stop.

Never read .env.local or print any secret.
```

## While Phase 0 runs

- Collect test links for the slots in `docs/test-set.md`. For the Instagram spike, have 5 public food reels ready. Paste the links into the planning thread if you'd like them checked.

## Your loop after every phase

1. Copy the STATUS REPORT block from the terminal and paste it into the planning thread (the "Build the cook mode app" thread).
2. The planning thread reviews it against the spec and sends back the next prompt, plus any fixes.
3. Paste that prompt into the terminal.
4. When you end a terminal session, run `/export ai-logs/<date>-phase-<N>.md` inside Claude Code. The brief asks for these logs.

If something goes sideways mid-phase (a weird error, an odd design, the terminal wants to change the plan), paste what it said into the planning thread. Don't argue with it in the terminal.

## What's in the kit

| File | What it is |
|---|---|
| `CLAUDE.md` | Rules for the terminal Claude: how to work, commit, log, keep secrets, and the quality bar |
| `docs/brief.md` | The case brief without the key, plus the submission checklist |
| `docs/product-spec.md` | Users, pains, MVP in 4 pillars, screens, trust rules, out of scope, metrics |
| `docs/design-system.md` | Tokens, type, components, screen specs, microcopy, UI QA checklist |
| `docs/architecture.md` | Stack, models, pipeline, data model, Instagram spike, caps, safety rules, failure table |
| `docs/build-plan.md` | 12 phases with acceptance checks and the status report format |
| `docs/test-set.md` | Test slots, ground truth format, scoring, results table |
| `docs/DECISIONS.md` | Decision log, pre-seeded with the 9 product decisions already made |
| `docs/BUILD_LOG.md`, `docs/COSTS.md` | Logs the brief asks for |
| `docs/submission.md` | One-page write-up outline and the 45-minute call plan |
| `docs/research/pain-points.md` | Your pain-point research, in full |
| `.claude/settings.json` | Blocks Claude from reading `.env` files and PDFs |
| `scripts/check-secrets.sh` | Blocks pushes that contain a key |
| `ai-logs/` | Where session exports go |
