import type { Metadata } from "next";
import { SearchX } from "lucide-react";
import { SiteBar } from "@/components/site-bar";
import { ErrorState } from "@/components/error-state";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <SiteBar />
      <main className="mx-auto flex w-full max-w-reading flex-1 flex-col px-4 pb-10 pt-8 sm:px-6">
        <ErrorState
          icon={SearchX}
          title="We can't find that page."
          body="The link may be old or mistyped. Paste a recipe video link to start fresh."
          primary={{ label: "Make a recipe", href: "/" }}
        />
      </main>
    </>
  );
}
