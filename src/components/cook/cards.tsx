"use client";

import { Clock, Eye, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SAFETY_LINES } from "@/lib/recipe/safety";
import { fmtRange } from "@/lib/recipe/format";
import type { RecipeStep, SafetyRuleId } from "@/lib/recipe/types";

/** Danger-tinted row with the fixed text for the rule (D-07). The model never writes this. */
export function SafetyLine({ rule }: { rule: SafetyRuleId }) {
  return (
    <p className="flex items-start gap-3 rounded-button bg-danger-bg p-3 text-small font-medium text-danger">
      <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
      <span>{SAFETY_LINES[rule]}</span>
    </p>
  );
}

const HEAT = { low: "low heat", medium: "medium heat", high: "high heat", off: "heat off" } as const;

/** "You're on track when...": the cue, time and heat, a "Show me" that seeks the clip, and safety. */
export function CheckpointCard({
  step,
  short,
  canShow,
  onShowMe,
}: {
  step: RecipeStep;
  short: boolean;
  canShow: boolean;
  onShowMe: () => void;
}) {
  const cp = step.checkpoint;
  const meta = [cp.timeRange ? fmtRange(cp.timeRange) : null, step.heat ? HEAT[step.heat] : null].filter(Boolean);
  return (
    <section aria-label="Checkpoint" className="rounded-card border border-success/30 bg-success-bg p-4">
      <p className="text-small font-semibold text-success">You&apos;re on track when&hellip;</p>
      <p className="mt-1 text-body-lg font-medium text-foreground">{short ? cp.cueShort : cp.cue}</p>
      {(meta.length > 0 || (canShow && cp.lookAtSec !== null)) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          {meta.length > 0 && (
            <p className="flex items-center gap-1.5 text-small text-foreground tabular-nums">
              <Clock className="size-4 text-success" aria-hidden />
              {meta.join(" · ")}
            </p>
          )}
          {canShow && cp.lookAtSec !== null && (
            <Button variant="secondary" size="md" onClick={onShowMe}>
              <Eye aria-hidden /> Show me
            </Button>
          )}
        </div>
      )}
      {step.safety.length > 0 && (
        <div className="mt-3 flex flex-col gap-2">
          {step.safety.map((r) => (
            <SafetyLine key={r} rule={r} />
          ))}
        </div>
      )}
    </section>
  );
}
