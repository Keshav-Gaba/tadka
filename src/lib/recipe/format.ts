/** Small display helpers shared by Recipe, Prep and Cook. Pure. */

export function fmtMinutes(m: number): string {
  const r = Math.round(m);
  if (r < 60) return `${r} min`;
  const h = Math.floor(r / 60);
  const rest = r % 60;
  return rest ? `${h} hr ${rest} min` : `${h} hr`;
}

/** { 25, 35 } -> "25 to 35 min"; { 60, 60 } -> "1 hr"; { 50, 70 } -> "50 min to 1 hr 10 min". */
export function fmtRange(r: { minMinutes: number; maxMinutes: number }): string {
  const a = Math.round(r.minMinutes);
  const b = Math.round(r.maxMinutes);
  if (a === b || b < a) return fmtMinutes(a);
  if (b < 60) return `${a} to ${b} min`;
  return `${fmtMinutes(a)} to ${fmtMinutes(b)}`;
}

/** Seconds -> "1:05" (or "1:02:05"). */
export function fmtClock(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

export const DIFFICULTY_LABEL = { easy: "Easy", medium: "Medium", involved: "Involved" } as const;

/** Sentence-case the first letter only; keeps "hing (asafoetida)" readable. */
export function capFirst(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}
