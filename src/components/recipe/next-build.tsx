import { Suspense } from "react";
import { ChefHat } from "lucide-react";
import { ErrorState } from "@/components/error-state";
import { SiteBar } from "@/components/site-bar";

/** Prep and Cook land in Phase 3. Until then, an honest stop instead of a 404. */
export function NextBuild({ params, what }: { params: Promise<{ id: string }>; what: string }) {
  return (
    <>
      <SiteBar />
      <main className="mx-auto w-full max-w-reading flex-1 px-4 py-10 sm:px-6">
        <Suspense fallback={null}>
          <Body params={params} what={what} />
        </Suspense>
      </main>
    </>
  );
}

async function Body({ params, what }: { params: Promise<{ id: string }>; what: string }) {
  const { id } = await params;
  return (
    <ErrorState
      icon={ChefHat}
      title={`${what} arrives in the next build.`}
      body="The recipe, amounts and servings are ready now. Step-by-step cooking with clips and checkpoints is being built next."
      primary={{ label: "Back to the recipe", href: `/r/${id}` }}
    />
  );
}
