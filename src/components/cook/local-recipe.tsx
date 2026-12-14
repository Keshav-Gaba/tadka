"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RecipeSkeleton } from "@/components/recipe/recipe-skeleton";
import { RecipeView } from "@/components/recipe/recipe-view";
import { SiteBar } from "@/components/site-bar";
import { splitRecipeId, videoUrlForId } from "@/lib/recipe/slug";
import { loadLocalRecipe } from "@/lib/recipe/local";
import type { Recipe } from "@/lib/recipe/types";
import { CookView } from "./cook-view";
import { DoneView } from "./done-view";
import { PrepView } from "./prep-view";

export type RecipeScreen = "overview" | "prep" | "cook" | "done";

/**
 * Fallback when the server has no copy (it keeps recipes per instance, D-21): use the one saved in this
 * tab, else send the cook to /new to make it (D-22).
 */
export function LocalRecipe({ id, screen }: { id: string; screen: RecipeScreen }) {
  const router = useRouter();
  const [state, setState] = useState<{ status: "loading" } | { status: "ready"; recipe: Recipe }>({ status: "loading" });

  useEffect(() => {
    const recipe = loadLocalRecipe(id);
    if (!recipe) {
      // D-22: nothing on this device or the server. A video ID means we can simply make it: go straight to processing.
      const url = videoUrlForId(id);
      const { dish } = splitRecipeId(id);
      router.replace(url ? `/new?url=${encodeURIComponent(url)}${dish ? `&dish=${encodeURIComponent(dish.replace(/-/g, " "))}` : ""}` : "/");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage exists only in the browser
    setState({ status: "ready", recipe });
  }, [id, router]);

  const bar = screen === "overview" ? null : <SiteBar />; // the overview page renders its own bar
  if (state.status === "loading") return <>{bar}<RecipeSkeleton /></>;
  if (state.status === "ready") {
    const r = state.recipe;
    if (screen === "cook") return <CookView recipe={r} />;
    return (
      <>
        {bar}
        {screen === "prep" ? <PrepView recipe={r} /> : screen === "done" ? <DoneView recipe={r} /> : <RecipeView recipe={r} />}
      </>
    );
  }

  return <>{bar}<RecipeSkeleton /></>; // redirecting to /new (see effect)
}
