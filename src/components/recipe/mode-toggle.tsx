"use client";

import { useState } from "react";
import { setCookMode, useCookModeChoice, type CookMode } from "@/lib/hooks/use-cook-mode";
import { cn } from "@/lib/utils";

const OPTIONS: Array<{ value: CookMode; label: string }> = [
  { value: "new", label: "New to cooking" },
  { value: "often", label: "I cook often" },
];

/** Segmented control. Unpicked on first visit; changes apply everywhere at once. */
export function ModeToggle({ className }: { className?: string }) {
  const choice = useCookModeChoice();
  return (
    <div
      role="radiogroup"
      aria-label="Your cooking experience"
      className={cn("grid grid-cols-2 gap-1 rounded-button bg-surface-muted p-1", className)}
    >
      {OPTIONS.map((o) => {
        const on = choice === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setCookMode(o.value)}
            className={cn(
              "h-12 rounded-[10px] text-body font-semibold transition-colors duration-150",
              on ? "bg-surface text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function ModeHint() {
  const choice = useCookModeChoice();
  return (
    <p className="mt-2 text-small text-muted-foreground">
      {choice === null
        ? "So we know how much detail to show. Change it any time."
        : choice === "new"
          ? "What to look for at every step, with common fixes shown up front."
          : "Short checkpoints. Fixes are one tap away."}
    </p>
  );
}

/** Recipe-screen section: the full picker until a choice is made, then one line that reopens it. */
export function GuidanceSection() {
  const choice = useCookModeChoice();
  const [open, setOpen] = useState(false);
  if (choice !== null && !open) {
    const label = OPTIONS.find((o) => o.value === choice)!.label;
    return (
      <p className="flex min-h-12 items-center justify-between gap-3 text-small text-muted-foreground">
        <span>
          Guidance: <span className="font-semibold text-foreground">{label}</span>
        </span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-12 items-center px-2 font-semibold text-primary underline-offset-4 hover:underline"
        >
          Change
        </button>
      </p>
    );
  }
  return (
    <section aria-labelledby="mode-heading">
      <h2 id="mode-heading" className="text-body font-semibold text-foreground">
        Your cooking experience
      </h2>
      <ModeToggle className="mt-3" />
      <ModeHint />
    </section>
  );
}
