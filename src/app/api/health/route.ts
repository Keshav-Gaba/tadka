import { connection } from "next/server";

/**
 * GET /api/health: is the AI key configured and accepted, and how much budget is left?
 * Never returns the key or any part of it. Uses OpenRouter's free key-info endpoint (no spend).
 */
export async function GET() {
  await connection(); // always run at request time, never prerendered
  const key = process.env.OPENROUTER_API_KEY ?? "";
  const keyConfigured = key.length > 0;
  const keyWellFormed = /^sk-or-v1-[0-9a-f]{64}$/.test(key);

  let keyAccepted: boolean | null = null;
  let budget: { limitUsd: number | null; usedUsd: number; remainingUsd: number | null } | null = null;
  if (keyConfigured) {
    try {
      const res = await fetch("https://openrouter.ai/api/v1/key", {
        headers: { Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      });
      keyAccepted = res.ok;
      if (res.ok) {
        const { data } = (await res.json()) as {
          data: { limit: number | null; usage: number; limit_remaining: number | null };
        };
        budget = { limitUsd: data.limit, usedUsd: data.usage, remainingUsd: data.limit_remaining };
      }
    } catch {
      keyAccepted = null; // OpenRouter unreachable
    }
  }

  const ok = keyConfigured && keyWellFormed && keyAccepted === true;
  return Response.json(
    { ok, ai: { keyConfigured, keyWellFormed, keyAccepted }, budget, checkedAt: new Date().toISOString() },
    { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
}
