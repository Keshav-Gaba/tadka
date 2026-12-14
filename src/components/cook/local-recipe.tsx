"use client";

import { useEffect, useState } from "react";
import { MonitorOff } from "lucide-react";
import { ErrorState } from "@/components/error-state";
import { RecipeSkeleton } from "@/components/recipe/recipe-skeleton";
import { RecipeView } from "@/components/recipe/recipe-view";
import { SiteBar } from "@/components/site-bar";
import { loadLocalRecipe } from "@/lib/recipe/local";
import type { Recipe } from "@/lib/recipe/types";
import { CookView } from "./cook-view";
import { DoneView } from "./done-view";
import { PrepView } from "./prep-view";

export type RecipeScreen = "overview" | "prep" | "cook" | "done";

/**
 * Fallback when the server has no copy (it keeps recipes per instance, D-21): use the one saved in this
 * tab, else say plainly it isn't here and offer to make it again. Never an endless spinner.
 */
export function LocalRecipe({ id, screen }: { id: string; screen: RecipeScreen }) {
  const [state, setState] = useState<{ status: "loading" } | { status: "missing" } | { status: "ready"; recipe: Recipe }>({ status: "loading" });

  useEffect(() => {
    const recipe = loadLocalRecipe(id);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage exists only in the browser
    setState(recipe ? { status: "ready", recipe } : { status: "missing" });
  }, [id]);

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

  const videoId = id.slice(id.indexOf(":") + 1);
  const url = id.startsWith("youtube:") ? `https://www.youtube.com/watch?v=${videoId}` : null;
  return (
    <>
      {bar}
      <main className="mx-auto w-full max-w-reading flex-1 px-4 py-10 sm:px-6">
        <ErrorState
          icon={MonitorOff}
          title="This recipe isn't on this device yet."
          body="Recipes are kept in the tab where you made them. Make it again from the video; it takes about half a minute."
          primary={url ? { label: "Make it again", href: `/new?url=${encodeURIComponent(url)}` } : { label: "Paste a video link", href: "/" }}
          secondary={{ label: "See a sample recipe", href: "/#samples" }}
        />
      </main>
    </>
  );
}
