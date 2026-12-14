import { CircleAlert } from "lucide-react";
import type { Recipe } from "@/lib/recipe/types";

const SHOWN = new Set<string>(["recipe_not_in_video", "unlisted_ingredient", "partial_steps"]);

/** Estimate-coloured callout listing what's missing, in plain words. */
export function CompletenessNote({ items }: { items: Recipe["completeness"] }) {
  // Missing amounts and unclear audio are covered by the per-row "estimated" tag (D-04).
  const shown = items.filter((i) => SHOWN.has(i.kind));
  if (!shown.length) return null;
  const notInVideo = shown.some((i) => i.kind === "recipe_not_in_video");
  return (
    <section aria-labelledby="gaps-heading" className="rounded-card border border-estimate/25 bg-estimate-bg p-4 text-estimate">
      <h2 id="gaps-heading" className="flex items-center gap-2 text-body font-semibold">
        <CircleAlert className="size-5 shrink-0" aria-hidden />
        {notInVideo ? "The video doesn't show the full recipe" : "Before you start"}
      </h2>
      <ul className="mt-2 flex list-disc flex-col gap-1 pl-7 text-small">
        {shown.map((i, idx) => (
          <li key={idx}>{i.text}</li>
        ))}
      </ul>
    </section>
  );
}
