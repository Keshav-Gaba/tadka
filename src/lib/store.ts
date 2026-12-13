import "server-only";
import { Redis } from "@upstash/redis";

/**
 * Key-value store: Upstash Redis (Vercel Marketplace) when its env vars are set,
 * otherwise an in-memory map so local dev and tests work without it.
 * Keys:
 *   recipe:{platform}:{videoId}  Recipe or Refusal, kept forever
 *   spend:total / spend:day:{YYYY-MM-DD}  USD floats from logged real costs
 *   rl:{kind}:{ip}:{hour}  rate-limit counters
 *   costlog  list of per-request cost entries (newest first, capped)
 *   stats:cache_hit / stats:cache_miss  counters
 */

type Mem = { map: Map<string, { v: unknown; exp: number | null }>; lists: Map<string, string[]> };
const g = globalThis as unknown as { __tadkaMem?: Mem; __tadkaRedis?: Redis | null };

function redis(): Redis | null {
  if (g.__tadkaRedis !== undefined) return g.__tadkaRedis;
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  g.__tadkaRedis = url && token ? new Redis({ url, token }) : null;
  return g.__tadkaRedis;
}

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

export const storeKind = () => (redis() ? "upstash" : "memory");

export async function kvGet<T>(key: string): Promise<T | null> {
  const r = redis();
  if (r) return (await r.get<T>(key)) ?? null;
  return (memGet(key) as T) ?? null;
}

export async function kvSet(key: string, value: unknown, opts: { exSec?: number } = {}) {
  const r = redis();
  if (r) {
    if (opts.exSec) await r.set(key, value, { ex: opts.exSec });
    else await r.set(key, value);
    return;
  }
  mem().map.set(key, { v: value, exp: opts.exSec ? Date.now() + opts.exSec * 1000 : null });
}

export async function kvDel(key: string) {
  const r = redis();
  if (r) await r.del(key);
  else mem().map.delete(key);
}

/** Atomic float add; sets a TTL the first time when given. */
export async function kvIncrFloat(key: string, by: number, opts: { exSec?: number } = {}): Promise<number> {
  const r = redis();
  if (r) {
    const v = await r.incrbyfloat(key, by);
    if (opts.exSec) await r.expire(key, opts.exSec);
    return Number(v);
  }
  const v = Number(memGet(key) ?? 0) + by;
  const old = mem().map.get(key);
  mem().map.set(key, { v, exp: old?.exp ?? (opts.exSec ? Date.now() + opts.exSec * 1000 : null) });
  return v;
}

/** Atomic counter with a TTL set on first increment (fixed window). */
export async function kvIncr(key: string, opts: { exSec?: number } = {}): Promise<number> {
  const r = redis();
  if (r) {
    const v = await r.incr(key);
    if (v === 1 && opts.exSec) await r.expire(key, opts.exSec);
    return v;
  }
  const v = Number(memGet(key) ?? 0) + 1;
  const old = mem().map.get(key);
  mem().map.set(key, { v, exp: old?.exp ?? (opts.exSec ? Date.now() + opts.exSec * 1000 : null) });
  return v;
}

export async function listPush(key: string, value: unknown, max = 500) {
  const r = redis();
  const s = JSON.stringify(value);
  if (r) {
    await r.lpush(key, s);
    await r.ltrim(key, 0, max - 1);
    return;
  }
  const l = mem().lists.get(key) ?? [];
  l.unshift(s);
  mem().lists.set(key, l.slice(0, max));
}

export async function listRange<T>(key: string, n = 500): Promise<T[]> {
  const r = redis();
  if (r) {
    const items = await r.lrange<unknown>(key, 0, n - 1);
    // @upstash/redis auto-parses JSON strings.
    return items.map((i) => (typeof i === "string" ? JSON.parse(i) : i)) as T[];
  }
  return (mem().lists.get(key) ?? []).slice(0, n).map((s) => JSON.parse(s)) as T[];
}

/** SET if not exists, with TTL. Returns true when this caller got the key (a simple lock). */
export async function kvSetNX(key: string, value: unknown, exSec: number): Promise<boolean> {
  const r = redis();
  if (r) return (await r.set(key, value, { nx: true, ex: exSec })) === "OK";
  if (memGet(key) != null) return false;
  mem().map.set(key, { v: value, exp: Date.now() + exSec * 1000 });
  return true;
}
