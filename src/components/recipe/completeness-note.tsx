import { CircleAlert } from "lucide-react";
import type { Recipe } from "@/lib/recipe/types";

/** Estimate-coloured callout listing what's missing, in plain words. */
export function CompletenessNote({ items }: { items: Recipe["completeness"] }) {
  if (!items.length) return null;
  const notInVideo = items.some((i) => i.kind === "recipe_not_in_video");
  return (
    <section aria-labelledby="gaps-heading" className="rounded-card border border-estimate/25 bg-estimate-bg p-4 text-estimate">
      <h2 id="gaps-heading" className="flex items-center gap-2 text-body font-semibold">
        <CircleAlert className="size-5 shrink-0" aria-hidden />
        {notInVideo ? "The video doesn't show the full recipe" : "A few things the video didn't say"}
      </h2>
      <ul className="mt-2 flex list-disc flex-col gap-1 pl-7 text-small">
        {items.map((i, idx) => (
          <li key={idx}>{i.text}</li>
        ))}
      </ul>
    </section>
  );
}
