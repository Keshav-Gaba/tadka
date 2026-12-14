"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Per-recipe progress saved on this device (architecture.md section 11), so a refresh or a
 * phone call never loses your place: servings, ticked prep, current step, finished flag.
 */
export interface Progress {
  servings?: number;
  prepDone?: string[];
  step?: number;
  finishedAt?: string;
  rating?: "great" | "okay" | "not_great";
}

/** Add the id if missing, remove it if present. Pure, so a tap always flips exactly once. */
export function toggleId(list: readonly string[] | undefined, id: string): string[] {
  const cur = list ?? [];
  return cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
}

const key = (id: string) => `tadka:progress:${id}`;
const listeners = new Set<() => void>();
const memory = new Map<string, string>();
const EMPTY = "{}";

function readRaw(id: string): string {
  try {
    return localStorage.getItem(key(id)) ?? memory.get(id) ?? EMPTY;
  } catch {
    return memory.get(id) ?? EMPTY;
  }
}

export function writeProgress(id: string, patch: Partial<Progress>) {
  const next = JSON.stringify({ ...parse(readRaw(id)), ...patch });
  memory.set(id, next);
  try {
    localStorage.setItem(key(id), next);
  } catch {
    /* storage full or private mode: memory copy still works for this visit */
  }
  listeners.forEach((l) => l());
}

const cache = new Map<string, Progress>();
function parse(raw: string): Progress {
  const hit = cache.get(raw);
  if (hit) return hit;
  let v: Progress = {};
  try {
    v = JSON.parse(raw) as Progress;
  } catch {
    v = {};
  }
  cache.set(raw, v);
  return v;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key?.startsWith("tadka:progress:") && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(id: string): [Progress, (patch: Partial<Progress>) => void] {
  const raw = useSyncExternalStore(subscribe, () => readRaw(id), () => EMPTY);
  const update = useCallback((patch: Partial<Progress>) => writeProgress(id, patch), [id]);
  return [parse(raw), update];
}
