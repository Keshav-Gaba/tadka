import Image from "next/image";
import Link from "next/link";
import { fmtRange } from "@/lib/recipe/format";
import { SAMPLES } from "@/lib/recipe/samples";
import { recipeSlug } from "@/lib/recipe/slug";

/** "Try one": bundled recipes that open instantly and cost nothing. */
export function SampleCards() {
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {SAMPLES.map((r) => (
        <li key={r.id}>
          <Link
            href={`/r/${recipeSlug(r.id)}`}
            className="group flex h-full items-center gap-3 rounded-card border border-border bg-surface p-3 transition-colors duration-150 hover:border-primary/40 sm:flex-col sm:items-stretch"
          >
            {r.source.thumbnailUrl && (
              <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-chip bg-surface-muted sm:w-full">
                <Image src={r.source.thumbnailUrl} alt="" fill sizes="(min-width: 640px) 200px, 112px" className="object-cover" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-body font-semibold text-foreground group-hover:text-primary">{r.title}</p>
              <p className="text-caption text-muted-foreground">
                {r.steps.length} steps · {fmtRange(r.totalTime)}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
