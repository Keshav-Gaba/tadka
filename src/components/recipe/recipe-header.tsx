import Image from "next/image";
import { Clock, ExternalLink, Flame, Gauge, Users } from "lucide-react";
import { YouTubeGlyph, InstagramGlyph } from "@/components/brand-icons";
import { DIFFICULTY_LABEL, fmtRange } from "@/lib/recipe/format";
import type { Recipe } from "@/lib/recipe/types";

/** Thumbnail, Fraunces title, creator with a link out, meta row, and the gas-stove assumption. */
export function RecipeHeader({ recipe }: { recipe: Recipe }) {
  const { source } = recipe;
  const Glyph = source.platform === "youtube" ? YouTubeGlyph : InstagramGlyph;
  return (
    <header className="flex flex-col gap-4">
      {source.thumbnailUrl && (
        <div className="relative aspect-video overflow-hidden rounded-card border border-border bg-surface-muted">
          <Image
            src={source.thumbnailUrl}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 720px, 100vw"
            className="object-cover"
          />
        </div>
      )}
      <div>
        <h1 className="font-display text-h2 font-semibold tracking-tight text-balance text-foreground sm:text-h1">
          {recipe.title}
        </h1>
        {recipe.nativeTitle && recipe.nativeTitle !== recipe.title && (
          <p lang={recipe.languageDetected?.split("-")[0] ?? undefined} className="mt-1 text-body-lg text-muted-foreground">
            {recipe.nativeTitle}
          </p>
        )}
        <a
          href={source.url}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex min-h-12 items-center gap-2 text-small font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <Glyph className="size-5 shrink-0" />
          <span>
            From <span className="text-foreground">{source.author ?? "the original video"}</span>
          </span>
          <ExternalLink className="size-4" aria-hidden />
          <span className="sr-only">(opens the original video)</span>
        </a>
      </div>
      <dl className="flex flex-wrap gap-x-5 gap-y-2 text-small text-foreground">
        <div className="flex items-center gap-1.5">
          <dt>
            <Clock className="size-4 text-muted-foreground" aria-hidden />
            <span className="sr-only">Total time</span>
          </dt>
          <dd className="tabular-nums">{fmtRange(recipe.totalTime)}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <dt>
            <Users className="size-4 text-muted-foreground" aria-hidden />
            <span className="sr-only">Servings</span>
          </dt>
          <dd>Serves {recipe.servings.value}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <dt>
            <Gauge className="size-4 text-muted-foreground" aria-hidden />
            <span className="sr-only">Difficulty</span>
          </dt>
          <dd>{DIFFICULTY_LABEL[recipe.difficulty]}</dd>
        </div>
      </dl>
      <p className="flex items-center gap-1.5 text-caption text-muted-foreground">
        <Flame className="size-4" aria-hidden />
        Times are for a home gas stove on medium heat.
      </p>
    </header>
  );
}
