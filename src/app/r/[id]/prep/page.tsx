import { RecipeGate } from "@/components/cook/recipe-gate";

export default function Page({ params }: PageProps<"/r/[id]/prep">) {
  return <RecipeGate params={params} view="prep" />;
}
