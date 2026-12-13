"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CompletenessNote } from "./completeness-note";
import { IngredientRow } from "./ingredient-row";
import { ModeHint, ModeToggle } from "./mode-toggle";
import { RecipeHeader } from "./recipe-header";
import { ServingsStepper } from "./servings-stepper";
import { useProgress } from "@/lib/hooks/use-progress";
import { recipeSlug } from "@/lib/recipe/slug";
import type { Recipe, RecipeIngredient } from "@/lib/recipe/types";
import { UNIT_ASSUMPTIONS } from "@/lib/recipe/units";

function groupIngredients(list: RecipeIngredient[]) {
  const groups: Array<{ name: string | null; items: RecipeIngredient[] }> = [];
  for (const ing of list) {
    const g = groups.find((x) => x.name === ing.group);
    if (g) g.items.push(ing);
    else groups.push({ name: ing.group, items: [ing] });
  }
  return groups;
}

/** Recipe screen (Trust it + Fit it): header, gaps, mode, ingredients with servings, steps preview. */
export function RecipeView({ recipe }: { recipe: Recipe }) {
  const [progress, update] = useProgress(recipe.id);
  const servings = progress.servings ?? recipe.servings.value;
  const scale = servings / recipe.servings.value;
  const groups = groupIngredients(recipe.ingredients);
  const slug = recipeSlug(recipe.id);

  return (
    <>
      <main className="mx-auto flex w-full max-w-reading flex-1 flex-col gap-8 px-4 pb-40 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 sm:pt-8">
        <RecipeHeader recipe={recipe} />

        {recipe.otherRecipesInVideo.length > 0 && (
          <p className="flex items-start gap-3 rounded-card border border-border bg-info-bg p-4 text-small text-info">
            <Info className="mt-0.5 size-5 shrink-0" aria-hidden />
            <span>
              This video has {recipe.otherRecipesInVideo.length + 1} recipes. Showing: {recipe.title}. Also in it:{" "}
              {recipe.otherRecipesInVideo.join(", ")}.
            </span>
          </p>
        )}

        <CompletenessNote items={recipe.completeness} />

        <section aria-labelledby="mode-heading">
          <h2 id="mode-heading" className="text-body font-semibold text-foreground">
            How much help do you want at the stove?
          </h2>
          <ModeToggle className="mt-3" />
          <ModeHint />
        </section>

        <section aria-labelledby="ingredients-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="ingredients-heading" className="font-display text-title font-semibold text-foreground">
              Ingredients
            </h2>
            <ServingsStepper value={servings} onChange={(v) => update({ servings: v })} />
          </div>
          <div className="mt-3 rounded-card border border-border bg-surface px-4">
            {groups.map((g, gi) => (
              <div key={g.name ?? gi} className={gi > 0 ? "border-t border-border pt-2" : undefined}>
                {g.name && groups.length > 1 && (
                  <h3 className="pt-3 text-caption font-semibold uppercase tracking-wide text-muted-foreground">{g.name}</h3>
                )}
                <ul className="divide-y divide-border">
                  {g.items.map((ing) => (
                    <IngredientRow key={ing.id} ingredient={ing} scale={scale} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-2 text-caption text-muted-foreground">{UNIT_ASSUMPTIONS}</p>
        </section>

        <section aria-labelledby="steps-heading">
          <h2 id="steps-heading" className="font-display text-title font-semibold text-foreground">
            {recipe.steps.length} steps
          </h2>
          <ol className="mt-3 flex flex-col gap-2">
            {recipe.steps.map((s) => (
              <li key={s.n} className="flex items-center gap-3 rounded-card border border-border bg-surface p-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-muted text-small font-semibold tabular-nums text-foreground">
                  {s.n}
                </span>
                <span className="text-body text-foreground">{s.title}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface shadow-sheet">
        <div className="mx-auto flex w-full max-w-reading gap-2 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
          <Button asChild size="lg" className="flex-[3]">
            <Link href={`/r/${slug}/prep`}>Start prep</Link>
          </Button>
          <Button asChild variant="ghost" size="lg" className="flex-[2]">
            <Link href={`/r/${slug}/cook`}>Skip to cooking</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
