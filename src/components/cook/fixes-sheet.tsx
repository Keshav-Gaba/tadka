"use client";

import { Wrench } from "lucide-react";
import { Sheet } from "./sheet";
import type { RecipeStep } from "@/lib/recipe/types";

/** "Not looking right?": pre-written symptom and fix pairs from the extraction. No AI call. */
export function FixesSheet({ open, onOpenChange, step }: { open: boolean; onOpenChange: (o: boolean) => void; step: RecipeStep }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Not looking right?">
      {step.fixes.length === 0 ? (
        <p className="py-4 text-body text-muted-foreground">
          No common fixes were noted for this step. Check the clip again, and go by the checkpoint above.
        </p>
      ) : (
        <ul className="flex flex-col gap-3 pb-2">
          {step.fixes.map((f) => (
            <li key={f.symptom} className="rounded-card border border-border bg-surface-muted p-4">
              <p className="text-body font-semibold text-foreground">{f.symptom}</p>
              <p className="mt-1 flex items-start gap-2 text-body text-foreground">
                <Wrench className="mt-1 size-4 shrink-0 text-primary" aria-hidden />
                <span>{f.fix}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
