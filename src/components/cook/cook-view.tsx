"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, MessageCircleQuestion, MonitorSmartphone, Wrench, X } from "lucide-react";
import { CheckpointCard } from "./cards";
import { AskSheet } from "./ask-sheet";
import { FixesSheet } from "./fixes-sheet";
import { StepClip } from "./step-clip";
import { TimerButton, TimerTray } from "./timers";
import { Button } from "@/components/ui/button";
import { useCookMode } from "@/lib/hooks/use-cook-mode";
import { useKeepAwake } from "@/lib/hooks/use-keep-awake";
import { useProgress } from "@/lib/hooks/use-progress";
import { useTimers } from "@/lib/hooks/use-timers";
import { capFirst } from "@/lib/recipe/format";
import { recipeSlug } from "@/lib/recipe/slug";
import type { Recipe } from "@/lib/recipe/types";
import { displayAmount } from "@/lib/recipe/units";

const INTERACTIVE = "button, a, input, summary, [role='dialog'], [role='radio']";

/** Cook screen (design-system section 4): one step at a time, hands-free friendly. */
export function CookView({ recipe }: { recipe: Recipe }) {
  const [progress, update] = useProgress(recipe.id);
  const mode = useCookMode();
  const slug = recipeSlug(recipe.id);
  const total = recipe.steps.length;
  const idx = Math.min(Math.max(progress.step ?? 0, 0), total - 1);
  const step = recipe.steps[idx];
  const last = idx === total - 1;
  const scale = (progress.servings ?? recipe.servings.value) / recipe.servings.value;

  const keepAwake = useKeepAwake(true);
  const { timers, now, start, dismiss } = useTimers(recipe.id);
  const [fixesOpen, setFixesOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [focus, setFocus] = useState<{ sec: number; nonce: number } | null>(null);
  const [dir, setDir] = useState<"next" | "back">("next");

  const ingredients = useMemo(
    () => step.ingredientIds.map((id) => recipe.ingredients.find((i) => i.id === id)).filter((i) => i !== undefined),
    [step, recipe.ingredients],
  );

  const go = (to: number) => {
    if (to < 0 || to >= total || to === idx) return;
    setDir(to > idx ? "next" : "back");
    setFocus(null);
    setFixesOpen(false);
    setAskOpen(false);
    update({ step: to });
  };
  const next = () => (last ? undefined : go(idx + 1));
  const back = () => go(idx - 1);

  // Tap right quarter to advance; swipe left/right to move.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onClick = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest(INTERACTIVE)) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX - r.left > r.width * 0.75) next();
  };

  // Keyboard: arrows move too.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (fixesOpen || askOpen) return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const mainRef = useRef<HTMLElement>(null);
  const showMe = () => {
    setFocus({ sec: step.checkpoint.lookAtSec ?? step.clip?.startSec ?? 0, nonce: Date.now() });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mainRef.current?.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  const timerId = `step-${step.n}`;
  const running = timers.some((t) => t.id === timerId);
  const canClip = recipe.source.hasVideo && step.clip !== null;

  return (
    <div className="mx-auto flex h-dvh w-full max-w-reading flex-col bg-background">
      <header className="shrink-0 px-4 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-6">
        <div className="flex items-center justify-between gap-2">
          <Button asChild variant="ghost" size="md" className="-ml-3">
            <Link href={`/r/${slug}`} aria-label="Exit cook mode">
              <X aria-hidden /> Exit
            </Link>
          </Button>
          <p className="text-body font-semibold text-foreground tabular-nums" aria-live="polite">
            Step {idx + 1} of {total}
          </p>
          <p
            className="flex items-center gap-1.5 text-caption text-muted-foreground"
            title={keepAwake.detail ?? undefined}
          >
            <MonitorSmartphone className="size-4" aria-hidden />
            {keepAwake.lockHeld || keepAwake.videoPlaying ? "Screen stays on" : "Tap to keep screen on"}
          </p>
        </div>
        <div
          role="progressbar"
          aria-label="Recipe progress"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={idx + 1}
          className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-muted"
        >
          <div className="h-full rounded-full bg-primary transition-[width] duration-250" style={{ width: `${((idx + 1) / total) * 100}%` }} />
        </div>
      </header>

      <main
        ref={mainRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        onClick={onClick}
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const t = touch.current;
          touch.current = null;
          if (!t) return;
          const dx = e.changedTouches[0].clientX - t.x;
          const dy = e.changedTouches[0].clientY - t.y;
          if (Math.abs(dx) > 60 && Math.abs(dy) < 40) (dx < 0 ? next : back)();
        }}
      >
        <StepClip
          videoId={recipe.source.videoId}
          platform={recipe.source.platform}
          sourceUrl={recipe.source.url}
          vertical={recipe.source.vertical}
          range={canClip && step.clip ? { start: step.clip.startSec, end: step.clip.endSec } : null}
          focus={focus}
          className="mt-3 h-[40dvh] min-h-48 w-full"
        />

        <div
          key={step.n}
          className={`flex flex-col gap-4 px-4 pb-6 pt-4 duration-250 animate-in fade-in sm:px-6 ${
            dir === "next" ? "slide-in-from-right-6" : "slide-in-from-left-6"
          } motion-reduce:slide-in-from-right-0 motion-reduce:slide-in-from-left-0`}
        >
          <div>
            <p className="text-small font-semibold text-primary">{capFirst(step.title)}</p>
            <h1 className="mt-1 text-step-narrow font-semibold text-foreground min-[360px]:text-step" data-testid="step-text">
              {step.text}
            </h1>
          </div>

          {ingredients.length > 0 && (
            <ul aria-label="Ingredients for this step" className="flex flex-wrap gap-2">
              {ingredients.map((ing) => {
                const a = displayAmount(ing, scale);
                return (
                  <li key={ing.id} className="rounded-chip border border-border bg-surface px-2.5 py-1.5 text-small text-foreground">
                    <span className="font-medium">{capFirst(ing.name)}</span>
                    {(a.primary ?? ing.rawText) && (
                      <span className="text-muted-foreground tabular-nums"> · {a.primary ?? ing.rawText}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {step.timerSec ? (
            <TimerButton
              seconds={step.timerSec}
              estimated={step.timerProvenance === "estimated" || step.timerProvenance === "vague"}
              running={running}
              onStart={() => start(timerId, `Step ${step.n}: ${capFirst(step.title)}`, step.timerSec!)}
            />
          ) : null}

          <CheckpointCard
            step={step}
            short={mode === "often"}
            canShow={canClip}
            onShowMe={showMe}
          />

          <div className="grid grid-cols-[1.7fr_1fr] gap-2">
            <Button variant="secondary" size="lg" className="px-3" onClick={() => setFixesOpen(true)}>
              <Wrench aria-hidden /> Not looking right?
            </Button>
            <Button variant="secondary" size="lg" className="px-3" onClick={() => setAskOpen(true)}>
              <MessageCircleQuestion aria-hidden /> Ask
            </Button>
          </div>

          {mode === "new" && step.fixes.length > 0 && (
            <ul aria-label="Common problems" className="flex flex-col gap-1 text-small text-muted-foreground">
              {step.fixes.map((f) => (
                <li key={f.symptom}>
                  <button
                    type="button"
                    onClick={() => setFixesOpen(true)}
                    className="min-h-12 w-full rounded-button px-1 text-left underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-ring"
                  >
                    If: {f.symptom}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      <footer className="shrink-0 border-t border-border bg-surface shadow-sheet">
        <TimerTray timers={timers} now={now} onDismiss={dismiss} />
        <div className="flex gap-2 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
          {idx === 0 ? (
            <Button asChild variant="secondary" size="xl" className="flex-[2]">
              <Link href={`/r/${slug}/prep`} aria-label="Back to prep">
                <ArrowLeft aria-hidden /> Back
              </Link>
            </Button>
          ) : (
            <Button variant="secondary" size="xl" className="flex-[2]" onClick={back} aria-label="Previous step">
              <ArrowLeft aria-hidden /> Back
            </Button>
          )}
          {last ? (
            <Button asChild size="xl" className="flex-[3]">
              <Link href={`/r/${slug}/done`} onClick={() => update({ finishedAt: new Date().toISOString() })}>
                <Check aria-hidden /> Finish
              </Link>
            </Button>
          ) : (
            <Button size="xl" className="flex-[3]" onClick={next} aria-label="Next step">
              Next <ArrowRight aria-hidden />
            </Button>
          )}
        </div>
      </footer>

      <FixesSheet open={fixesOpen} onOpenChange={setFixesOpen} step={step} />
      <AskSheet open={askOpen} onOpenChange={setAskOpen} recipeId={recipe.id} stepN={step.n} mode={mode} />
    </div>
  );
}
