"use client";

import Link from "next/link";
import { useState } from "react";
import { Frown, Meh, PartyPopper, Share2 } from "lucide-react";
import { StepClip } from "./step-clip";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/lib/hooks/use-progress";
import { recipeSlug } from "@/lib/recipe/slug";
import type { Recipe } from "@/lib/recipe/types";
import { cn } from "@/lib/utils";

const RATINGS = [
  { value: "great", label: "Turned out great", icon: PartyPopper },
  { value: "okay", label: "It was okay", icon: Meh },
  { value: "not_great", label: "Not great", icon: Frown },
] as const;

/** Done: the final checkpoint next to the video's last moment, a rating stored on this device, next actions. */
export function DoneView({ recipe }: { recipe: Recipe }) {
  const [progress, update] = useProgress(recipe.id);
  const [note, setNote] = useState("");
  const slug = recipeSlug(recipe.id);
  const lastStep = recipe.steps[recipe.steps.length - 1];
  const clip = lastStep.clip;
  const tail = recipe.source.hasVideo && clip ? { start: Math.max(clip.startSec, clip.endSec - 8), end: clip.endSec } : null;

  const share = async () => {
    const url = `${window.location.origin}/r/${slug}`;
    try {
      if (navigator.share) await navigator.share({ title: recipe.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setNote("Link copied.");
      }
    } catch {
      /* the share sheet was dismissed */
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-reading flex-1 flex-col gap-6 px-4 pb-10 pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-6 sm:pt-10">
      <div>
        <p className="text-small font-semibold text-success">All {recipe.steps.length} steps done</p>
        <h1 className="font-display text-h2 font-semibold text-foreground">{recipe.title}</h1>
      </div>

      <section aria-label="Final check" className="overflow-hidden rounded-card border border-border bg-surface">
        {tail && (
          <StepClip
            videoId={recipe.source.videoId}
            platform={recipe.source.platform}
            sourceUrl={recipe.source.url}
            vertical={recipe.source.vertical}
            range={tail}
            className="h-56 w-full"
          />
        )}
        <div className="bg-success-bg p-4">
          <p className="text-small font-semibold text-success">Does yours look like this?</p>
          <p className="mt-1 text-body-lg font-medium text-foreground">{lastStep.checkpoint.cue}</p>
        </div>
      </section>

      <section aria-labelledby="rate-h">
        <h2 id="rate-h" className="font-display text-title font-semibold text-foreground">
          How did it turn out?
        </h2>
        <div role="radiogroup" aria-labelledby="rate-h" className="mt-3 grid gap-2">
          {RATINGS.map(({ value, label, icon: Icon }) => {
            const on = progress.rating === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => update({ rating: value })}
                className={cn(
                  "flex min-h-16 items-center gap-3 rounded-card border px-4 text-left text-body-lg font-semibold outline-none transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  on ? "border-primary bg-estimate-bg text-foreground" : "border-border bg-surface text-foreground hover:bg-surface-muted",
                )}
              >
                <Icon className="size-6 text-primary" aria-hidden /> {label}
              </button>
            );
          })}
        </div>
        {progress.rating && (
          <p className="mt-2 text-small text-muted-foreground" role="status">
            Saved on this device.
          </p>
        )}
      </section>

      <div className="flex flex-col gap-2">
        <Button asChild size="lg">
          <Link href="/">Cook another</Link>
        </Button>
        <Button variant="secondary" size="lg" onClick={share}>
          <Share2 aria-hidden /> Share this recipe
        </Button>
        {note && (
          <p className="text-center text-small text-muted-foreground" role="status">
            {note}
          </p>
        )}
        <Button asChild variant="ghost" size="lg">
          <Link href={`/r/${slug}/cook`} onClick={() => update({ step: 0 })}>
            Cook it again
          </Link>
        </Button>
      </div>
    </main>
  );
}
