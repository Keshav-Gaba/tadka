import { PRICES, VIDEO_TOKENS_PER_SEC } from "@/lib/ai/models";

/** Cost and abuse controls (docs/architecture.md section 9). Pure logic; storage lives in store.ts. */

export const MAX_DURATION_SEC = 25 * 60;
export const MAX_COST_PER_RECIPE_USD = 0.15;
export const EXTRACTIONS_PER_IP_PER_HOUR = 10;
export const ASKS_PER_IP_PER_HOUR = 30;
const PROMPT_TOKENS = 3_000; // prompt + description text
const OUTPUT_TOKENS = 8_000; // generous; measured 2-5k

export function spendCaps(env: Record<string, string | undefined> = process.env) {
  const num = (v: string | undefined, d: number) => {
    const n = Number(v);
    return v && Number.isFinite(n) && n >= 0 ? n : d;
  };
  return { dailyUsd: num(env.DAILY_SPEND_CAP_USD, 1), totalUsd: num(env.TOTAL_SPEND_CAP_USD, 15) };
}

/** Worst-case cost of one extraction. With no duration known (oEmbed only), assumes the 25-min maximum. */
export function estimateExtractionCostUsd(durationSec: number | null, model: string): number {
  const p = PRICES[model] ?? { inPerM: 1, outPerM: 5 };
  const sec = durationSec ?? MAX_DURATION_SEC;
  const tokensIn = sec * VIDEO_TOKENS_PER_SEC + PROMPT_TOKENS;
  return (tokensIn * p.inPerM + OUTPUT_TOKENS * p.outPerM) / 1_000_000;
}

export type GuardResult =
  | { ok: true; estimatedUsd: number }
  | { ok: false; code: "too_long" | "too_expensive" | "daily_cap" | "total_cap"; estimatedUsd: number };

export function checkGuards(input: {
  durationSec: number | null;
  model: string;
  spentTodayUsd: number;
  spentTotalUsd: number;
  caps: { dailyUsd: number; totalUsd: number };
}): GuardResult {
  const estimatedUsd = estimateExtractionCostUsd(input.durationSec, input.model);
  if (input.durationSec != null && input.durationSec > MAX_DURATION_SEC) return { ok: false, code: "too_long", estimatedUsd };
  if (estimatedUsd > MAX_COST_PER_RECIPE_USD) return { ok: false, code: "too_expensive", estimatedUsd };
  if (input.spentTotalUsd + estimatedUsd > input.caps.totalUsd) return { ok: false, code: "total_cap", estimatedUsd };
  if (input.spentTodayUsd + estimatedUsd > input.caps.dailyUsd) return { ok: false, code: "daily_cap", estimatedUsd };
  return { ok: true, estimatedUsd };
}

/** UTC day key; the daily cap resets at 05:30 IST. */
export const dayKey = (d = new Date()) => d.toISOString().slice(0, 10);
/** Fixed one-hour window key for rate limits. */
export const hourKey = (d = new Date()) => d.toISOString().slice(0, 13);
