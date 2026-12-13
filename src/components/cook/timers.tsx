"use client";

import { BellRing, Timer as TimerIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmtTimer, type Timer } from "@/lib/hooks/use-timers";
import { fmtMinutes } from "@/lib/recipe/format";
import { cn } from "@/lib/utils";

/** One tap starts the step's timer. Shows "estimated" when the video didn't give the time. */
export function TimerButton({
  seconds,
  estimated,
  running,
  onStart,
}: {
  seconds: number;
  estimated: boolean;
  running: boolean;
  onStart: () => void;
}) {
  return (
    <Button variant="secondary" size="lg" className="w-full justify-between" onClick={onStart} disabled={running}>
      <span className="inline-flex items-center gap-2">
        <TimerIcon aria-hidden /> {running ? "Timer running" : `Start ${fmtMinutes(seconds / 60)} timer`}
      </span>
      {estimated && !running && <span className="rounded-chip bg-estimate-bg px-2 py-0.5 text-caption font-semibold text-estimate">estimated</span>}
    </Button>
  );
}

/** Pinned above the action bar. A finished timer pulses and stays until dismissed. */
export function TimerTray({ timers, now, onDismiss }: { timers: Timer[]; now: number; onDismiss: (id: string) => void }) {
  if (timers.length === 0) return null;
  return (
    <ul aria-label="Timers" className="flex flex-col gap-2 border-t border-border bg-surface px-4 pt-3 sm:px-6">
      {timers.map((t) => {
        const left = t.endAt - now;
        const done = left <= 0;
        return (
          <li
            key={t.id}
            role={done ? "alert" : undefined}
            className={cn(
              "flex items-center justify-between gap-3 rounded-card border px-4 py-2",
              done ? "animate-pulse border-primary bg-estimate-bg motion-reduce:animate-none" : "border-border bg-surface-muted",
            )}
          >
            <div className="min-w-0">
              <p className="truncate text-small text-muted-foreground">{t.label}</p>
              <p className="flex items-center gap-2 text-timer font-semibold text-foreground tabular-nums" data-testid="timer-remaining">
                {done ? (
                  <>
                    <BellRing className="size-6 text-primary" aria-hidden /> Time&apos;s up
                  </>
                ) : (
                  fmtTimer(left)
                )}
              </p>
            </div>
            <button
              type="button"
              aria-label={done ? `Dismiss ${t.label} timer` : `Cancel ${t.label} timer`}
              onClick={() => onDismiss(t.id)}
              className="grid size-12 shrink-0 place-items-center rounded-button text-foreground outline-none hover:bg-border focus-visible:outline-3 focus-visible:outline-ring"
            >
              <X className="size-6" aria-hidden />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
