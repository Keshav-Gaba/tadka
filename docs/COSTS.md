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

**Phase 0 total: $0.262 over 12 runs** (OpenRouter account usage agrees to the cent; `usage.cost` is trustworthy). Video tokens: about 92 per second on Gemini 3.x, about 296 on Gemini 2.5.

## Summary (for the write-up)
- Median cost per new recipe: $____ (Shorts/Reels $____, 8 to 15 min $____)
- p90: $____
- Cost per Ask: $____
- Total spend during the build: $____ of $20
- What $20 buys at these rates: ____ recipes
- 10,000 new recipes a day would cost about $____ per day before caching
