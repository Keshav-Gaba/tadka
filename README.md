# Tadka

Paste a YouTube recipe link and cook from it step by step. Each step has its own clip on loop, a checkpoint for what "done" looks like, a timer, safety notes, fixes when something goes wrong, and an Ask button that knows which step you're on.

**Live:** https://tadka-swart.vercel.app

Built for the Circle Health "Recipe Video to Cook Mode" case.

## Read these first
- [docs/WRITEUP.md](docs/WRITEUP.md): the one-page write-up
- [docs/PRODUCT_THINKING.md](docs/PRODUCT_THINKING.md): personas, journey, pain points and how the MVP was chosen
- [docs/TEST_RESULTS.md](docs/TEST_RESULTS.md): test videos, results and costs
- [docs/DECISIONS.md](docs/DECISIONS.md): every product and technical decision, with the reason for each
- [docs/BUILD_LOG_SUMMARY.md](docs/BUILD_LOG_SUMMARY.md): tools, time and the AI moment (full log in docs/BUILD_LOG.md)
- [ai-logs/](ai-logs/): the AI coding session logs (Claude Code)

## How it works
1. **Text check:** YouTube metadata and the description are checked first. Non-recipes are turned away in about 2 s.
2. **One video call:** OpenRouter passes the YouTube URL to Gemini, which watches the video. It returns the recipe, step timestamps, checkpoints and fixes as JSON. Videos of 3 minutes or less use Flash-Lite; longer ones use 3.8 Flash.
3. **Code cleanup:** timestamps are converted from text, amounts the video didn't state are tagged "estimated", katori and spoon units are added, and safety lines come from fixed rules.
4. The result is streamed to the browser, cached, and kept in the tab.

## Stack
Next.js 16 (App Router), TypeScript, Tailwind 4, shadcn/ui, Zod, Vitest. Hosted on Vercel. Models: Gemini 3.5 Flash-Lite and 3.8 Flash via OpenRouter.

## Run locally
```bash
npm install
cp .env.example .env.local   # add OPENROUTER_API_KEY and YOUTUBE_API_KEY
npm run dev
npm test
```

Secrets live only in `.env.local` and in Vercel's environment variables. Run `scripts/check-secrets.sh` before every push.
