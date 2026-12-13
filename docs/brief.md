# Case brief: Recipe Video to Cook Mode (Circle Health)

This is a key-free copy of the brief. The original PDF contains the API key, so it must never enter this repo.

Sent 7 Dec 2026. Original deadline 10 Dec 2026, extended (new date: ________).

## The problem
Cooking from a recipe video is painful. (Why?) Build a web app that takes an Instagram Reel or YouTube video link and turns it into something a person can actually follow and cook from.

## What to build
- A web app that accepts an Instagram Reel or YouTube URL and produces a recipe a home cook can follow while cooking.
- Everything else is up to you: what the experience looks like, what it handles, and what it leaves out.

## Ground rules
- Time: spend as much or as little as you like; "we care about what you build and how you think".
- Tools: any coding agent and tools.
- Testing: test on at least 5 real videos you choose, and include some that are hard for your app.

## AI budget
- An OpenRouter API key with a $20 credit limit, for the AI the app itself uses (not for the coding agent). "Treat it like a production budget; cost per recipe matters."
- Cloudflare's free tier is also allowed ("quite generous for some open models").

## What to submit
1. A live link to the working app.
2. A code repo with the full commit history. Commit as you go; don't squash.
3. The test set: the video links tested and how well the app did on each.
4. A one-page write-up covering:
   - the key decisions and why
   - what you chose not to build
   - what can go wrong, and how the app handles it
   - roughly what one recipe costs to process
   - what you'd do with another week
5. A short build log: tools used, rough time spent, and one moment where AI saved a lot of time or led you astray.
6. AI session logs for this project (exported chats or coding-agent sessions), only from this project.

## What happens next
A 45-minute call: walk through the app and the reasoning; **they will try a video or two of their own on the call**.

## Submission checklist (track it here)
- [ ] Live link works on a phone (Android Chrome and iPhone Safari)
- [ ] Repo shared, with full history and no secrets anywhere in history
- [ ] `docs/test-set.md` results table filled in, with 8 to 10 videos including hard ones
- [ ] `docs/WRITEUP.md` fits on one page
- [ ] `docs/BUILD_LOG.md` covers tools, time and the AI moment
- [ ] `ai-logs/` holds every Claude Code session, plus links or exports of the planning chats
- [ ] Spend so far and cost per recipe recorded in `docs/COSTS.md`
