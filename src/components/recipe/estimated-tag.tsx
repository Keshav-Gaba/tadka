"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/**
 * The only provenance shown in the UI (D-04). Same label everywhere: "estimated".
 * Tap (or click) explains it; the trigger is a real button with a 48px hit area.
 */
export function EstimatedTag({ className, rawText }: { className?: string; rawText?: string | null }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "relative inline-flex items-center rounded-chip bg-estimate-bg px-2 py-0.5 text-caption font-semibold text-estimate",
            "after:absolute after:-inset-x-1 after:-inset-y-3 after:content-['']",
            className,
          )}
          aria-label="Estimated amount. What does this mean?"
        >
          estimated
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-64 rounded-card border border-border bg-surface p-3 text-small text-foreground shadow-lg ring-0">
        {rawText ? (
          <p>
            The video said &ldquo;{rawText}&rdquo; but no exact amount. This is a typical amount.
          </p>
        ) : (
          <p>The video didn&apos;t say how much. This is a typical amount.</p>
        )}
      </PopoverContent>
    </Popover>
  );
}
