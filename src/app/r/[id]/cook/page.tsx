import { NextBuild } from "@/components/recipe/next-build";

export default function CookPage({ params }: PageProps<"/r/[id]/cook">) {
  return <NextBuild params={params} what="Cook mode" />;
}
