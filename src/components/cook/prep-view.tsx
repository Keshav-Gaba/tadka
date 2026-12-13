"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/lib/hooks/use-progress";
import { capFirst } from "@/lib/recipe/format";
import { recipeSlug } from "@/lib/recipe/slug";
import type { Recipe } from "@/lib/recipe/types";
import { cn } from "@/lib/utils";
import { displayAmount } from "@/lib/recipe/units";
import { ModeToggle } from "@/components/recipe/mode-toggle";

const GROUPS = [
  { kind: "soak", label: "Soak or rest first" },
  { kind: "chop", label: "Chop and slice" },
  { kind: "measure", label: "Measure out" },
  { kind: "ready", label: "Keep within reach" },
] as const;

/** Prep checklist: whole row is the tap target; ticked rows dim and strike. Never blocks "Start cooking". */
export function PrepView({ recipe }: { recipe: Recipe }) {
  const [progress, update] = useProgress(recipe.id);
  const done = new Set(progress.prepDone ?? []);
  const scale = (progress.servings ?? recipe.servings.value) / recipe.servings.value;
  const slug = recipeSlug(recipe.id);
  const toggle = (id: string) => {
    const next = new Set(done);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    update({ prepDone: [...next] });
  };
  const groups = GROUPS.map((g) => ({ ...g, items: recipe.prep.filter((p) => p.kind === g.kind) })).filter((g) => g.items.length > 0);
  const readyCount = recipe.prep.filter((p) => done.has(p.id)).length;

  return (
    <>
      <main className="mx-auto flex w-full max-w-reading flex-1 flex-col gap-6 px-4 pb-40 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 sm:pt-8">
        <div>
          <Link href={`/r/${slug}`} className="inline-flex min-h-12 items-center text-small font-semibold text-primary">
            &larr; Recipe
          </Link>
          <h1 className="font-display text-h2 font-semibold text-foreground">Get ready</h1>
          <p className="text-body text-muted-foreground">{recipe.title}</p>
          <p className="mt-2 text-body font-semibold text-foreground tabular-nums" aria-live="polite" data-testid="prep-progress">
            {readyCount} of {recipe.prep.length} ready
          </p>
        </div>

        {recipe.prep.length === 0 ? (
          <p className="rounded-card border border-border bg-surface p-4 text-body text-muted-foreground">
            This recipe has no prep to do ahead. Start cooking when you have your ingredients out.
          </p>
        ) : (
          groups.map((g) => (
            <section key={g.kind} aria-labelledby={`g-${g.kind}`}>
              <h2 id={`g-${g.kind}`} className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">
                {g.label}
              </h2>
              <ul className="mt-2 overflow-hidden rounded-card border border-border bg-surface">
                {g.items.map((p, i) => {
                  const on = done.has(p.id);
                  const amounts = p.ingredientIds
                    .map((id) => recipe.ingredients.find((x) => x.id === id))
                    .filter((x) => x !== undefined)
                    .map((x) => {
                      const a = displayAmount(x, scale).primary;
                      return a ? `${capFirst(x.name.replace(/\s*\(.*\)$/, ""))} ${a}` : null;
                    })
                    .filter(Boolean);
                  return (
                    <li key={p.id} className={cn(i > 0 && "border-t border-border")}>
                      <label className="flex min-h-14 cursor-pointer items-start gap-3 px-4 py-3">
                        <input type="checkbox" checked={on} onChange={() => toggle(p.id)} className="peer sr-only" />
                        <span
                          aria-hidden
                          className={cn(
                            "mt-0.5 grid size-7 shrink-0 place-items-center rounded-chip border-2 transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
                            on ? "border-success bg-success text-surface" : "border-border bg-surface",
                          )}
                        >
                          {on && <Check className="size-5" />}
                        </span>
                        <span className={cn("min-w-0", on && "opacity-60")}>
                          <span className={cn("block text-body text-foreground", on && "line-through")}>{capFirst(p.text)}</span>
                          {amounts.length > 0 && (
                            <span className="block text-small text-muted-foreground tabular-nums">{amounts.join(" · ")}</span>
                          )}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}

        <section aria-labelledby="mode-h">
          <h2 id="mode-h" className="text-body font-semibold text-foreground">
            How much help at the stove?
          </h2>
          <ModeToggle className="mt-3" />
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface shadow-sheet">
        <div className="mx-auto w-full max-w-reading px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
          <Button asChild size="xl" className="w-full">
            <Link href={`/r/${slug}/cook`} onClick={() => update({ step: progress.step ?? 0 })}>
              Start cooking
            </Link>
          </Button>
        </div>
      </div>
    </>
  );
}
