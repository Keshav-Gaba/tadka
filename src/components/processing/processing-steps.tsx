import { Check } from "lucide-react";
import { STAGES, type StageId } from "@/lib/pipeline/errors";
import { cn } from "@/lib/utils";

/** Vertical list of stages: done / active (soft pulse) / pending. Never a bare spinner. */
export function ProcessingSteps({ current, finished, almostThere }: { current: StageId | null; finished?: boolean; almostThere?: boolean }) {
  const idx = current ? STAGES.findIndex((s) => s.id === current) : -1;
  return (
    <ol className="flex flex-col" aria-label="Progress">
      {STAGES.map((s, i) => {
        const state = finished || i < idx ? "done" : i === idx ? "active" : "pending";
        return (
          <li key={s.id} className="flex items-center gap-3 py-2.5" aria-current={state === "active" ? "step" : undefined}>
            <span
              className={cn(
                "relative grid size-7 shrink-0 place-items-center rounded-full",
                state === "done" && "bg-success-bg text-success",
                state === "active" && "bg-primary/15",
                state === "pending" && "border-2 border-border",
              )}
            >
              {state === "done" && <Check className="size-4" strokeWidth={3} aria-hidden />}
              {state === "active" && (
                <>
                  <span className="absolute inset-0 animate-ping rounded-full bg-primary/25 motion-reduce:hidden" />
                  <span className="size-2.5 rounded-full bg-primary" />
                </>
              )}
            </span>
            <span
              className={cn(
                "text-body",
                state === "active" ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
            >
              {almostThere && state === "active" && s.id === "check" ? "Almost there: double-checking amounts" : s.label}
              <span className="sr-only">{state === "done" ? " (done)" : state === "active" ? " (in progress)" : ""}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
