import { ArrowRightLeft } from "lucide-react";
import { EstimatedTag } from "./estimated-tag";
import { capFirst } from "@/lib/recipe/format";
import type { RecipeIngredient } from "@/lib/recipe/types";
import { displayAmount } from "@/lib/recipe/units";

const isEstimated = (p: string) => p === "estimated" || p === "vague";

/** Name (native name kept), amount in Indian units first with the original muted, estimated tag, swap. */
export function IngredientRow({ ingredient: ing, scale }: { ingredient: RecipeIngredient; scale: number }) {
  const amt = displayAmount(ing, scale);
  const estimated = isEstimated(ing.provenance);
  const words = !amt.primary ? (ing.rawText ?? "as needed") : null;
  return (
    <li className="flex flex-col gap-1 py-3">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-body font-medium text-foreground">{capFirst(ing.name)}</p>
          {ing.prepNote && <p className="text-small text-muted-foreground">{ing.prepNote}</p>}
        </div>
        <div className="flex shrink-0 flex-col items-end text-right">
          <p className="text-body font-semibold text-foreground tabular-nums">
            {amt.primary ?? <span className="font-normal text-muted-foreground">{words}</span>}
          </p>
          {amt.original && <p className="text-caption text-muted-foreground tabular-nums">{amt.original}</p>}
          {estimated && <EstimatedTag className="mt-1" rawText={ing.rawText} />}
        </div>
      </div>
      {ing.swap && (
        <p className="flex items-start gap-2 text-small text-muted-foreground">
          <ArrowRightLeft className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <span>
            No {ing.name.replace(/\s*\(.*\)$/, "")}? <span className="font-medium text-foreground">{ing.swap.name}</span>{" "}
            works. {ing.swap.note}
          </span>
        </p>
      )}
    </li>
  );
}
