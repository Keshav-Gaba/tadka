import { RecipeGate } from "@/components/cook/recipe-gate";

export default function Page({ params }: PageProps<"/r/[id]/cook">) {
  return <RecipeGate params={params} view="cook" />;
}
