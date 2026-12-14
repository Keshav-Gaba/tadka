# Tadka

**Paste a YouTube recipe link. Cook from it, step by step.** Each step has its own looping clip, a checkpoint for what "on track" looks like, a timer, safety lines, fixes for when something goes wrong, and an Ask assistant that knows the current step.

**Live app:** https://tadka-swart.vercel.app

Submission for the Circle Health case "Recipe Video to Cook Mode".

## Submission contents

| Brief item | Where |
|---|---|
| Live app | https://tadka-swart.vercel.app |
| Code with full commit history | This repository |
| Test set and results | [docs/TEST_RESULTS.md](docs/TEST_RESULTS.md) |
| One-page write-up | [docs/WRITEUP.md](docs/WRITEUP.md) |
| Build log | [docs/BUILD_LOG.md](docs/BUILD_LOG.md) |
| AI session logs | [ai-logs/](ai-logs/) |

**Supporting material:** [docs/PRODUCT_THINKING.md](docs/PRODUCT_THINKING.md) (problem framing, users, prioritisation, MVP) · [docs/DECISIONS.md](docs/DECISIONS.md) (decision log)

## How it works

1. **Text check.** YouTube metadata and description are read first; non-recipes are rejected in ~2 s with no video cost.
2. **One video call.** OpenRouter passes the YouTube URL to Gemini, which watches the video and returns the recipe, step timestamps, checkpoints and fixes as JSON. Videos up to 3 minutes use 3.5 Flash-Lite; longer ones use 3.8 Flash.
3. **Deterministic clean-up in code.** Timestamps converted, unstated amounts tagged "estimated", katori and spoon units added, safety lines applied from fixed rules.
4. **Delivery.** The result streams to the browser, is cached, and is kept in the browser tab.

## Stack

Next.js 16 (App Router), TypeScript, Tailwind 4, shadcn/ui, Zod, Vitest, Playwright. Hosted on Vercel. Models: Gemini 3.5 Flash-Lite and 3.8 Flash via OpenRouter.

## Local setup

```bash
npm install
cp .env.example .env.local   # add OPENROUTER_API_KEY and YOUTUBE_API_KEY
npm run dev
npm test
```

Secrets live only in `.env.local` and Vercel environment variables. `scripts/check-secrets.sh` is run before every push.
