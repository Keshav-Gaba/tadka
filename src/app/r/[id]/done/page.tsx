import { RecipeGate } from "@/components/cook/recipe-gate";

export default function Page({ params }: PageProps<"/r/[id]/done">) {
  return <RecipeGate params={params} view="done" />;
}
