# Build log: summary

The full day-by-day log is in [BUILD_LOG.md](BUILD_LOG.md). The raw AI sessions are in [ai-logs/](../ai-logs/).

## Tools
I worked alone, using two AI tools side by side:
- **Claude in claude.ai, as a thinking partner.** I used it for:
  - research (personas, journey, pain points, solution scoring)
  - planning (product spec, design system, architecture)
  - writing the prompt for each build phase
  - reviewing each build report against my spec
- **Claude Code in the terminal, as the builder.** It wrote the code, tests, spikes and evals. I started on Opus and moved to Sonnet to save credits. Each phase ran in a fresh session, and every session is exported to `ai-logs/`.
- **App stack:**
  - OpenRouter with Gemini 3.5 Flash-Lite and 3.8 Flash
  - the YouTube Data API
  - Next.js and shadcn/ui
  - Vercel
  - GitHub, with every phase committed and the history unsquashed

## Time
- **Research and planning:** 13 Dec. This covered personas, the journey, pain points, solution scoring and the build kit.
- **Build:** about 8 to 9 hours of Claude Code sessions, from the evening of 13 Dec to midday on 14 Dec. In order:
  1. Foundation and spikes
  2. Thin slice
  3. Cook mode
  4. Fit it and Ask
  5. Phone fixes
  6. UX pass
  7. Final fixes

## The AI moment
The app hung on my iPhone but never on my laptop. Claude Code first suspected the stream parser and spent a session proving the parser was fine.

The real cause came from reading its status report. The server kept each finished recipe only in memory, and the phone's next request landed on a different Vercel instance that had never seen it. The fix was to send the whole recipe to the browser with the "done" event and keep it there. The same root cause later broke Ask, and the same fix solved it.

**Lesson:** AI is fast at checking a hypothesis, and just as fast at checking the wrong one. The human job was to question the hypothesis.

## Also worth knowing
- **AI got timestamps wrong:** the model wrote 8:08 as "808". Timestamps are now text that code converts.
- **AI invented dishes:** the model listed "other recipes in this video" that were really links to other videos in the description. I caught it in review and fixed it.
- **Cost:** the whole build spent about $0.50 of the $20 OpenRouter budget.
