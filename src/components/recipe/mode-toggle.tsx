"use client";

import { setCookMode, useCookModeChoice, type CookMode } from "@/lib/hooks/use-cook-mode";
import { cn } from "@/lib/utils";

const OPTIONS: Array<{ value: CookMode; label: string }> = [
  { value: "new", label: "New to this" },
  { value: "often", label: "I cook often" },
];

/** Segmented control. Unpicked on first visit; changes apply everywhere at once. */
export function ModeToggle({ className }: { className?: string }) {
  const choice = useCookModeChoice();
  return (
    <div
      role="radiogroup"
      aria-label="How much guidance"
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
        ? "Pick one. You can change it any time."
        : choice === "new"
          ? "Full checkpoints at every step, and fixes open by default."
          : "Short checkpoints. Fixes are one tap away."}
    </p>
  );
}
