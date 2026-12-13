import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteBar } from "@/components/site-bar";
import { ProcessingClient } from "@/components/processing/processing-client";

export const metadata: Metadata = { title: "Making your recipe" };

/** Processing screen: /new?url=<video link>. Streams pipeline stages, then opens the recipe. */
export default function NewRecipePage() {
  return (
    <>
      <SiteBar />
      <main className="mx-auto flex w-full max-w-reading flex-1 flex-col px-4 pb-10 pt-4 sm:px-6 sm:pt-8">
        <Suspense fallback={null}>
          <ProcessingClient />
        </Suspense>
      </main>
    </>
  );
}
