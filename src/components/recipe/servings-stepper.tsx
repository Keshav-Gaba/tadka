"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

/** − / value / + with 48px buttons. Rescales the amounts live. */
export function ServingsStepper({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-1" role="group" aria-label="Servings">
      <Button variant="secondary" size="icon" aria-label="Fewer servings" disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus aria-hidden />
      </Button>
      <p className="min-w-[5.5rem] text-center text-body font-semibold tabular-nums" aria-live="polite">
        Serves {value}
      </p>
      <Button variant="secondary" size="icon" aria-label="More servings" disabled={value >= 20} onClick={() => onChange(value + 1)}>
        <Plus aria-hidden />
      </Button>
    </div>
  );
}
