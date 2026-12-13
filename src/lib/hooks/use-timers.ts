"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Cook timers stored as end timestamps, so they survive a refresh and step changes
 * (architecture.md section 11). Several can run at once. Finish = Web Audio chime + vibration.
 */
export interface Timer {
  id: string;
  label: string;
  endAt: number;
  /** Set once the chime has played, so a refresh doesn't ring it again. */
  rang?: boolean;
}

const key = (recipeId: string) => `tadka:timers:${recipeId}`;
const listeners = new Set<() => void>();
const memory = new Map<string, string>();

function readRaw(recipeId: string): string {
  try {
    return localStorage.getItem(key(recipeId)) ?? memory.get(recipeId) ?? "[]";
  } catch {
    return memory.get(recipeId) ?? "[]";
  }
}

function write(recipeId: string, timers: Timer[]) {
  const raw = JSON.stringify(timers);
  memory.set(recipeId, raw);
  try {
    localStorage.setItem(key(recipeId), raw);
  } catch {
    /* private mode: memory copy only */
  }
  listeners.forEach((l) => l());
}

const parsed = new Map<string, Timer[]>();
function parse(raw: string): Timer[] {
  const hit = parsed.get(raw);
  if (hit) return hit;
  let v: Timer[] = [];
  try {
    const j = JSON.parse(raw);
    if (Array.isArray(j)) v = j;
  } catch {
    v = [];
  }
  parsed.set(raw, v);
  return v;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key?.startsWith("tadka:timers:") && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

let audio: AudioContext | null = null;
/** Call from a tap so the browser lets the chime play later. */
export function primeAudio() {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
  } catch {
    /* no Web Audio: vibration and the visual pulse still work */
  }
}

export function chime() {
  try {
    primeAudio();
    if (audio) {
      const t0 = audio.currentTime;
      [880, 1175, 880].forEach((f, i) => {
        const o = audio!.createOscillator();
        const g = audio!.createGain();
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + i * 0.28);
        g.gain.exponentialRampToValueAtTime(0.25, t0 + i * 0.28 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.28 + 0.25);
        o.connect(g).connect(audio!.destination);
        o.start(t0 + i * 0.28);
        o.stop(t0 + i * 0.28 + 0.26);
      });
    }
    navigator.vibrate?.([300, 120, 300, 120, 300]);
  } catch {
    /* best effort */
  }
}

export function useTimers(recipeId: string) {
  const raw = useSyncExternalStore(subscribe, () => readRaw(recipeId), () => "[]");
  const timers = parse(raw);
  const [now, setNow] = useState(() => Date.now());
  const timersRef = useRef(timers);
  useEffect(() => {
    timersRef.current = timers;
  });

  // Tick only while something is on the clock.
  const active = timers.length > 0;
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      const list = timersRef.current;
      const fresh = list.filter((x) => x.endAt <= n && !x.rang);
      if (fresh.length) {
        chime();
        write(recipeId, list.map((x) => (fresh.includes(x) ? { ...x, rang: true } : x)));
      }
    }, 250);
    return () => clearInterval(t);
  }, [active, recipeId]);

  const start = useCallback(
    (id: string, label: string, seconds: number) => {
      primeAudio();
      const rest = timersRef.current.filter((t) => t.id !== id);
      write(recipeId, [...rest, { id, label, endAt: Date.now() + seconds * 1000 }]);
    },
    [recipeId],
  );
  const dismiss = useCallback(
    (id: string) => write(recipeId, timersRef.current.filter((t) => t.id !== id)),
    [recipeId],
  );
  return { timers, now, start, dismiss };
}

export function fmtTimer(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
