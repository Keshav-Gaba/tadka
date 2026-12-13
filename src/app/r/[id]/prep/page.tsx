import { NextBuild } from "@/components/recipe/next-build";

export default function PrepPage({ params }: PageProps<"/r/[id]/prep">) {
  return <NextBuild params={params} what="Prep checklist" />;
}
