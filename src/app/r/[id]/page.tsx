import { Suspense } from "react";
import type { Metadata } from "next";
import { SearchX } from "lucide-react";
import { ErrorState } from "@/components/error-state";
import { RecipeSkeleton } from "@/components/recipe/recipe-skeleton";
import { RecipeView } from "@/components/recipe/recipe-view";
import { SiteBar } from "@/components/site-bar";
import { getRecipe } from "@/lib/recipe/get";
import { idFromSlug } from "@/lib/recipe/slug";

/** Shareable recipe page: /r/yt-<videoId>. Samples and cached recipes render; anything else offers to make it. */
export async function generateMetadata({ params }: PageProps<"/r/[id]">): Promise<Metadata> {
  const { id: slug } = await params;
  const id = idFromSlug(slug);
  const recipe = id ? await getRecipe(id) : null;
  if (!recipe) return { title: "Recipe" };
  const description = `${recipe.steps.length} steps, each with its clip from the video and a checkpoint. From ${recipe.source.author ?? "the original video"}.`;
  return {
    title: recipe.title,
    description,
    openGraph: {
      title: recipe.title,
      description,
      images: recipe.source.thumbnailUrl ? [{ url: recipe.source.thumbnailUrl }] : undefined,
    },
  };
}

export default function RecipePage({ params }: PageProps<"/r/[id]">) {
  return (
    <>
      <SiteBar />
      <Suspense fallback={<RecipeSkeleton />}>
        <RecipeLoader params={params} />
      </Suspense>
    </>
  );
}

async function RecipeLoader({ params }: { params: PageProps<"/r/[id]">["params"] }) {
  const { id: slug } = await params;
  const id = idFromSlug(slug);
  const recipe = id ? await getRecipe(id) : null;
  if (recipe) return <RecipeView recipe={recipe} />;

  const [platform, videoId] = id ? [id.slice(0, id.indexOf(":")), id.slice(id.indexOf(":") + 1)] : [null, null];
  const url =
    platform === "youtube"
      ? `https://www.youtube.com/watch?v=${videoId}`
      : platform === "instagram"
        ? `https://www.instagram.com/reel/${videoId}/`
        : null;
  return (
    <main className="mx-auto w-full max-w-reading flex-1 px-4 py-10 sm:px-6">
      <ErrorState
        icon={SearchX}
        title={url ? "We haven't made this recipe yet." : "This recipe link doesn't look right."}
        body={url ? "It takes about half a minute the first time. After that it opens instantly for everyone." : "Check the link, or start from a video."}
        primary={url ? { label: "Make this recipe", href: `/new?url=${encodeURIComponent(url)}` } : { label: "Paste a video link", href: "/" }}
        secondary={url ? { label: "Try another link", href: "/" } : undefined}
      />
    </main>
  );
}
