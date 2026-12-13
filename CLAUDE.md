# CLAUDE.md: Tadka, a guided cook mode for recipe videos

You are building a web app for a product-management case interview (Circle Health, "Recipe Video to Cook Mode"). The person driving you is Keshav, the candidate. The panel will judge the product thinking, the quality of the build, and how Keshav works with AI. They will also paste their own videos into the live app on the call. So an app that works reliably on an unseen video beats one with more features.

"Tadka" is a working name. It lives in one constant (`APP_NAME`), so it is easy to change.

## Read these first, in this order

1. `docs/brief.md`: the case brief and the submission list. It is the governing document.
2. `docs/product-spec.md`: who it is for, what is in and out, and the UX and trust rules. **It is the source of truth for scope.**
3. `docs/design-system.md`: the visual and interaction system. The UI must look finished, not rough.
4. `docs/architecture.md`: stack, extraction pipeline, data model, cost controls and failure handling.
5. `docs/build-plan.md`: phases, acceptance checks and the status-report format.
6. `docs/test-set.md`: how we evaluate.
7. `docs/research/pain-points.md`: background research. Skim it, and come back to it when a product call needs evidence.

If a doc and your instinct disagree, the doc wins. If two docs disagree, `product-spec.md` wins on scope and `architecture.md` wins on implementation. If something is ambiguous or seems wrong, write it under "Questions for control room" in your status report and carry on with the most likely reading. Don't silently redesign.

## How we work

- **One phase at a time.** Do only the phase you were asked to do. At the end of each phase, print the STATUS REPORT (format in `docs/build-plan.md`) and stop. Keshav pastes it into a planning thread, which reviews it and sends back the next prompt.
- **Plan before you build.** At the start of a phase, write a short plan (5 to 10 lines) and then execute it. Don't wait for approval unless the phase says to.
- **Commit as you go.** The commit history is part of the submission and must show how the work evolved. Make small, meaningful commits: one per working unit, never one giant commit, never squash. Use Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`, `spike:`). Push after each phase.
- **Deploy early and often.** The live link must exist from Phase 0. Every phase ends deployed.
- **Verify, don't assume.** APIs, model IDs, prices and library versions change. Check current official docs before relying on a detail (OpenRouter, Next.js, Vercel, YouTube). Where `architecture.md` says "verify", verify, and record the result.
- **Look at what you build.** For any UI work, run the app and take Playwright screenshots at 390x844 (phone) and 1280x800 (desktop). Check them against `docs/design-system.md` before you call a phase done. Save the final screenshots of each phase to `docs/screenshots/phase-N/`.
- **Keep it simple.** Prefer fewer moving parts. No new service, database or library without a line in `docs/DECISIONS.md` saying why.

## Lean mode

- Never read docs/research/. Open only the doc sections a prompt names; use grep.
- Build UI against fixtures/. Call OpenRouter only when testing the pipeline.
- Screenshots only at phase end: phone, light mode, key screens.
- Run only tests related to a change; full suite once at phase end.
- After 3 failed attempts at one problem, stop and report.
- STATUS REPORT: 25 lines max. Demo-grade: no scale work; keep errors graceful and UI polished.

## Logging (required for the submission)

- `docs/BUILD_LOG.md`: append an entry at the end of every working session. Include the date, the phase, what got done, the rough time spent, and any moment where AI saved a lot of time or led you astray. Write those moments down when they happen, with specifics. The write-up needs at least one good story.
- `docs/DECISIONS.md`: one short entry per real decision (context, decision, why, alternatives, and whether it is reversible). It is pre-seeded with the product decisions already made. Add the technical ones as you make them.
- `docs/COSTS.md`: after each phase, record measured OpenRouter spend: tokens in and out, cost per recipe by path, and total spend so far. Use real numbers from the API's usage and cost fields, not estimates.
- AI session logs: Keshav exports each session with `/export` into `ai-logs/`. If he forgets, remind him in the status report.

## Secrets: non-negotiable

- The OpenRouter key lives only in `.env.local` (local) and in Vercel environment variables (prod). It is never committed, printed, logged or echoed.
- **Never read `.env.local` or any `.env*` file other than `.env.example`.** Don't run `cat`, `grep`, `printenv` or `echo` on secrets. This session's transcript is submitted, so a printed key would be leaked. To check that a variable exists, use `node -e "console.log(!!process.env.OPENROUTER_API_KEY)"` after loading the env, or ask Keshav.
- Never put the brief PDF in the repo. It contains the key. `docs/brief.md` is the key-free copy.
- `.gitignore` must cover `.env*` (except `.env.example`), `.vercel`, `node_modules` and `*.pdf`.
- Run `scripts/check-secrets.sh` before every push. It fails if anything that looks like an OpenRouter key is staged or anywhere in history.
- The key is called only from server code. The browser never sees it.

## Budget

The $20 OpenRouter credit is a production budget, and cost per recipe is graded. Rules:
- Cache every processed video by `platform:videoId`. A repeat link costs $0.
- Use a cheap model by default. Use a stronger model only after a measured failure, and log it.
- Development spend: don't burn credit testing in loops. Save fixtures of real model responses in `fixtures/` and build the UI against them. Call the live model only when testing the pipeline itself.
- Enforce the spend caps in `architecture.md` in code from Phase 2 onwards.

## Quality bar

- Mobile-first. The main use is a phone propped on a kitchen counter. Desktop must still look good.
- Follow `docs/design-system.md` exactly: tokens, type scale, components and states. Every screen has designed loading, empty and error states. No unstyled defaults, no lorem ipsum, no emoji in the UI.
- Accessibility: WCAG 2.2 AA contrast, real buttons and labels, focus states, `prefers-reduced-motion` respected, touch targets of at least 48px.
- TypeScript strict. Validate every model response with Zod before it reaches the UI.
- Honest UI. Never show a guessed amount without the "estimated" tag. Never claim food is safe to eat. When something fails, say what happened and offer the next action.
- Tests: unit tests for pure logic (URL parsing, scaling, unit conversion, caps), plus one Playwright smoke test of the main flow against fixtures. Keep them fast.

## Commands

- `npm run dev`: local dev (http://localhost:3000; reads `.env.local`)
- `npm run build`: production build
- `npm run lint` / `npm run typecheck`: ESLint, and `next typegen && tsc --noEmit`
- `npm test`: unit tests (Vitest, `tests/unit/`)
- `npm run e2e`: Playwright smoke test (`e2e/`; builds and serves on :3100, or set `E2E_BASE_URL`)
- `npm run eval`: run the test set (Phase 9; placeholder until then)
- `node scripts/screenshots.mjs <baseUrl> <outDir> <paths...>`: phone and desktop screenshots, light and dark
- `scripts/check-secrets.sh`: secret scan (run before every push)
- Deploy: `vercel deploy --prod` (until the GitHub integration deploys on push)
- Health: `GET /api/health` shows whether the AI key is set and accepted, and the budget left
