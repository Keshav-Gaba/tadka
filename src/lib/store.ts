import "server-only";

/**
 * In-memory key-value store (D-13: demo scope, no Redis). Lives per server instance, so a cold
 * start forgets non-sample recipes; the bundled samples always work. Keys:
 *   recipe:{platform}:{videoId}  Recipe or Refusal
 *   spend:total / spend:day:{YYYY-MM-DD}  USD from logged real costs (per instance)
 *   costlog  list of per-request cost entries (newest first, capped), also printed to logs
 */

type Mem = { map: Map<string, { v: unknown; exp: number | null }>; lists: Map<string, string[]> };
const g = globalThis as unknown as { __tadkaMem?: Mem };

function mem(): Mem {
  g.__tadkaMem ??= { map: new Map(), lists: new Map() };
  return g.__tadkaMem;
}
function memGet(key: string) {
  const e = mem().map.get(key);
  if (!e) return null;
  if (e.exp && e.exp < Date.now()) {
    mem().map.delete(key);
    return null;
  }
  return e.v;
}
const exp = (exSec?: number) => (exSec ? Date.now() + exSec * 1000 : null);

export async function kvGet<T>(key: string): Promise<T | null> {
  return (memGet(key) as T) ?? null;
}

export async function kvSet(key: string, value: unknown, opts: { exSec?: number } = {}) {
  mem().map.set(key, { v: value, exp: exp(opts.exSec) });
}

export async function kvDel(key: string) {
  mem().map.delete(key);
}

export async function kvIncrFloat(key: string, by: number, opts: { exSec?: number } = {}): Promise<number> {
  const v = Number(memGet(key) ?? 0) + by;
  mem().map.set(key, { v, exp: mem().map.get(key)?.exp ?? exp(opts.exSec) });
  return v;
}

/** SET if not exists, with TTL. Returns true when this caller got the key (a simple lock). */
export async function kvSetNX(key: string, value: unknown, exSec: number): Promise<boolean> {
  if (memGet(key) != null) return false;
  mem().map.set(key, { v: value, exp: exp(exSec) });
  return true;
}

export async function listPush(key: string, value: unknown, max = 500) {
  const l = mem().lists.get(key) ?? [];
  l.unshift(JSON.stringify(value));
  mem().lists.set(key, l.slice(0, max));
}
