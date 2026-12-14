import { Suspense } from "react";
import { SearchX } from "lucide-react";
import { CookView } from "./cook-view";
import { DoneView } from "./done-view";
import { LocalRecipe } from "./local-recipe";
import { PrepView } from "./prep-view";
import { ErrorState } from "@/components/error-state";
import { RecipeSkeleton } from "@/components/recipe/recipe-skeleton";
import { SiteBar } from "@/components/site-bar";
import { getRecipe } from "@/lib/recipe/get";
import { idFromSlug } from "@/lib/recipe/slug";

type View = "prep" | "cook" | "done";

/** Loads the recipe for /r/[id]/prep|cook|done, with a designed state if it isn't there. */
export function RecipeGate({ params, view }: { params: Promise<{ id: string }>; view: View }) {
  return (
    <Suspense fallback={<RecipeSkeleton />}>
      <Body params={params} view={view} />
    </Suspense>
  );
}

async function Body({ params, view }: { params: Promise<{ id: string }>; view: View }) {
  const { id: slug } = await params;
  const id = idFromSlug(slug);
  const recipe = id ? await getRecipe(id) : null;
  if (!recipe) return id ? <LocalRecipe id={id} screen={view} /> : <BadLink />;
  if (view === "prep") return <><SiteBar /><PrepView recipe={recipe} /></>;
  if (view === "done") return <><SiteBar /><DoneView recipe={recipe} /></>;
  return <CookView recipe={recipe} />;
}

function BadLink() {
  return (
    <>
      <SiteBar />
      <main className="mx-auto w-full max-w-reading flex-1 px-4 py-10 sm:px-6">
        <ErrorState icon={SearchX} title="This recipe link doesn't look right." body="Check the link, or start from a video." primary={{ label: "Paste a video link", href: "/" }} />
      </main>
    </>
  );
}
