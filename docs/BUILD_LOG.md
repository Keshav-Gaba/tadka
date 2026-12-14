# Tadka: Build Log

Solo build. Raw session exports are in [ai-logs/](../ai-logs/); working notes from the build are in [build-notes/](build-notes/).

## Tools

| Purpose | Tool |
|---|---|
| Research, product planning, build reviews | Claude (claude.ai): personas, journey, problem scoring, solution scoring, product spec, design system, architecture; a written prompt for each build stage; review of each build report against the spec |
| Code | Claude Code (terminal): code, tests, spikes, evals. Opus at first, then Sonnet to control cost. A fresh session per stage, each exported to `ai-logs/` |
| App AI | OpenRouter → Gemini 3.5 Flash-Lite and 3.8 Flash; YouTube Data API |
| App stack | Next.js, TypeScript, Tailwind, shadcn/ui, Zod, Vitest, Playwright; Vercel; GitHub (full, unsquashed history) |

## Time

| Stage | When | Time |
|---|---|---|
| Research and planning: personas, journey, problem and solution scoring, build plan | 13 Dec | Most of the day |
| Build: foundation and spikes → recipe pipeline → cook mode → kitchen fit and Ask → phone fixes → UX pass → final fixes | 13 Dec evening to 14 Dec midday | ~8 to 9 h |

## AI moment

**Symptom.** Recipes finished processing, but the recipe page hung on iPhone and never on a laptop.

**Where AI led astray.** The AI-drafted fix plan (from the claude.ai planning sessions) named the stream parser as the likely cause and prescribed parser hardening. Claude Code reproduced the stream in an iPhone browser simulation and disproved the parser in minutes, yet still built the prescribed hardening and listed the real culprit, recipes held in one server instance's memory, only as an unproven suspect.

**How it was resolved.** Reviewing the session report connected that suspect to how Vercel spreads requests across server instances: the phone's next request reached an instance that had never seen the recipe. One targeted fix, sending the full recipe to the device with the result, resolved it. The same root cause later broke Ask on phones, and the same fix resolved that too.

**Lesson.** AI tests a hypothesis in minutes, including the wrong one. The human job is choosing which hypothesis is worth testing.

## Other notable moments

| Moment | Outcome |
|---|---|
| Model wrote 8:08 as "808" when asked for seconds; invisible on 60-second test videos | Timestamps requested as text and converted in code. Every timestamp test now includes a long video |
| Model listed linked videos in the description as extra dishes | Caught by tapping a chip in review; prompt rule added |
| Scoring script built before the prompt fix | Turned a vague "amounts look off" into a number; ingredient recall on draft ground truth moved from 88–96% to 100% |
| Model choice made on checkpoint quality, not JSON validity | Gemini 3.1 Flash-Lite wrote "spices are roasted and aromatic"; 3.5 Flash-Lite wrote "spices darken a shade, crackle and smell nutty", for under a cent more per video |
