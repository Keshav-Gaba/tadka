# Costs (measured, not estimated)

Budget: $20 OpenRouter credit. App caps: $1.00 per day, $15.00 in total (configurable).

## Planning estimate (replace with measurements)
Gemini 3.1 Flash Lite at $0.25/M input and $1.50/M output, assuming about 300 video tokens per second: a 60 s video ≈ 18k tokens ≈ $0.006 to $0.01; an 8 min video ≈ 145k tokens ≈ $0.04; one Ask ≈ $0.002; a cache hit = $0.

## Measured
| Date | Phase | Video / call | Path | Model | Tokens in | Tokens out | Cost $ | Latency s |
|---|---|---|---|---|---|---|---|---|
| 13 Dec | 0 | Short (poha, 60 s) | spike1 v0 | 2.5-flash-lite | 18,520 | 2,090 | 0.0031 | 5.6 |
| 13 Dec | 0 | Short | spike1 v0 | 3.1-flash-lite | 6,019 | 1,855 | 0.0043 | 3.4 |
| 13 Dec | 0 | Short | spike1 v1 | 3.1-flash-lite | 6,076 | 1,478 | 0.0037 | 3.0 |
| 14 Dec | 0 | Short | spike1 v2 | 3.5-flash-lite | 6,317 | 2,323 | 0.0077 | 3.1 |
| 13 Dec | 0 | Short | spike1 v0 | 3.8-flash | 6,019 | 3,861 | 0.0190 | 4.2 |
| 13 Dec | 0 | Long (kadhai paneer, 8:53) | spike1 v0 | 2.5-flash-lite | 157,784 | 4,898 | 0.0212 | 27.2 |
| 13 Dec | 0 | Long | spike1 v0 | 3.1-flash-lite | 49,056 | 2,898 | 0.0166 | 5.7 |
| 13 Dec | 0 | Long | spike1 v1 | 3.1-flash-lite | 49,113 | 3,467 | 0.0175 | 4.4 |
| 14 Dec | 0 | Long | spike1 v2 | 3.1-flash-lite | 49,354 | 3,239 | 0.0172 | 3.1 |
| 14 Dec | 0 | Long | spike1 v2 | 3.5-flash-lite | 49,354 | 4,167 | 0.0252 | 4.2 |
| 13 Dec | 0 | Long | spike1 v0 | 3.8-flash | 49,056 | 6,729 | 0.0620 | 7.5 |
| 14 Dec | 0 | Long | spike1 v2 | 3.8-flash | 49,354 | 7,393 | 0.0647 | 5.8 |

| 14 Dec | 0 | N'Oven onion snacks (3:10) | spike1 v2 | 3.5-flash-lite | 18,141 | 2,092 | 0.0107 | 5.9 |
| 14 Dec | 0 | Ranveer rawa cutlet (12:44, Hindi) | spike1 v2 | 3.5-flash-lite | 70,384 | 4,692 | 0.0328 | 8.3 |

**Phase 0 total: $0.306 over 14 runs** (OpenRouter account usage agrees to the cent; `usage.cost` is trustworthy). Video tokens: about 92 per second on Gemini 3.x, about 296 on Gemini 2.5.

### Phase 2 (pipeline v3: text gate + one streamed video call, prompt v3, 14 Dec)

| Date | Phase | Video | Path | Model | Tokens in | Tokens out | Cost (USD, incl. gate) | Latency (s) |
|---|---|---|---|---|---|---|---|---|
| 14 Dec | 2 | N'Oven onion snacks (3:10) | youtube_video | 3.5-flash-lite | 19,269 | 2,531 | 0.0121 | 8.1 |
| 14 Dec | 2 | Poha Short (1:01) | youtube_video | 3.5-flash-lite | 7,079 | 2,360 | 0.0080 | 7.1 |
| 14 Dec | 2 | Kadhai paneer (8:53) | youtube_video | 3.5-flash-lite | 51,789 | 5,660 | 0.0297 | 16.5 |
| 14 Dec | 2 | Dal tadka (4:53) | youtube_video | 3.5-flash-lite | 29,047 | 6,250 | 0.0239 | 18.9 |
| 14 Dec | 2 | "Me at the zoo" (not a recipe) | refused at text gate | 3.5-flash-lite | small | small | < 0.001 | 2 |

Cache hit: $0, 23 ms locally. **Phase 2 spend: $0.074. Total so far: $0.380 of $20** (OpenRouter key usage).

### D-17 routing (14 Dec): measured cost and clip sync by model (from stored fixtures, no new calls)

| Model | Video | Cost | Clip sync within 3 s |
|---|---|---|---|
| 3.5-flash-lite | Short, 1:01 | $0.008 | 100% |
| 3.5-flash-lite | 3:10 | $0.012 | 38% |
| 3.5-flash-lite | 8:53 | $0.030 | 80% (v3), 25% (v2) |
| 3.8-flash | 8:53 | about $0.065 | 88 to 100% |

## Summary (for the write-up)
- Median cost per new recipe: $____ (Phase 0 indication with the default model: 60 s $0.008, 3 min $0.011, 9 min $0.025, 13 min $0.033)
- p90: $____
- Cost per Ask: about $0.0004 text (about 690 tokens in, 60 out), about $0.0007 with a 1024 px photo (about 1,900 tokens in). Measured on 5 live calls, Phase 4, total $0.0024
- Total spend during the build: $____ of $20
- What $20 buys at these rates: ____ recipes
- 10,000 new recipes a day would cost about $____ per day before caching

- D-22 test: 1 extraction (picked dish, video path) $0.0589, 51.8k in / 5.5k out, 35 s.
