"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CompletenessNote } from "./completeness-note";
import { IngredientRow } from "./ingredient-row";
import { GuidanceSection } from "./mode-toggle";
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
  const step = progress.step ?? 0;
  const resume = step > 0 && !progress.finishedAt;

  return (
    <>
      <main className="mx-auto flex w-full max-w-reading flex-1 flex-col gap-8 px-4 pb-40 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 sm:pt-8">
        <RecipeHeader recipe={recipe} />

        {recipe.otherRecipesInVideo.length > 0 && (
          <section aria-labelledby="also-heading" className="-mt-4">
            <h2 id="also-heading" className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">
              Also in this video
            </h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {recipe.otherRecipesInVideo.map((name) => (
                <li key={name}>
                  <Button asChild variant="secondary" size="md" className="h-12">
                    <Link href={`/new?url=${encodeURIComponent(recipe.source.url)}&dish=${encodeURIComponent(name)}`}>{name}</Link>
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <CompletenessNote items={recipe.completeness} />

        <GuidanceSection />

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
        <div className="mx-auto w-full max-w-reading px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
          <Button asChild size="xl" className="w-full">
            {resume ? (
              <Link href={`/r/${slug}/cook`}>Continue · Step {step + 1}</Link>
            ) : (
              <Link href={`/r/${slug}/prep`}>Let&rsquo;s cook</Link>
            )}
          </Button>
        </div>
      </div>
    </>
  );
}
