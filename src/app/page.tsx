import { ChefHat, ListChecks, PlayCircle } from "lucide-react";
import { HomeClient } from "@/components/home/home-client";
import { SampleCards } from "@/components/home/sample-cards";
import { APP_NAME, APP_PROMISE } from "@/lib/config";

const HOW = [
  { icon: ListChecks, title: "Real amounts", text: "Ingredients in katori and spoons. Guesses are marked." },
  { icon: PlayCircle, title: "Each step's clip", text: "The moment from the video, on loop. No scrubbing." },
  { icon: ChefHat, title: "A checkpoint at every step", text: "What it should look like now, and what to do if it doesn't." },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(3rem,env(safe-area-inset-top))] sm:px-6 sm:pt-24">
      <header>
        <p className="font-display text-h2 font-semibold tracking-tight text-primary">{APP_NAME}</p>
        <h1 className="mt-6 font-display text-h1 font-semibold tracking-tight text-balance text-foreground">
          {APP_PROMISE}
        </h1>
        <p className="mt-3 max-w-[60ch] text-body-lg text-muted-foreground">
          Paste a recipe video. Get real amounts, the right clip for each step, and a checkpoint
          that tells you if you&apos;re on track.
        </p>
      </header>

      <section aria-label="Start with a link" className="mt-8">
        <HomeClient />
      </section>

      <section id="samples" aria-labelledby="samples-heading" className="mt-10 scroll-mt-6">
        <h2 id="samples-heading" className="text-small font-semibold uppercase tracking-wide text-muted-foreground">
          Try one
        </h2>
        <div className="mt-3">
          <SampleCards />
        </div>
      </section>

      <section aria-labelledby="how-heading" className="mt-10">
        <h2 id="how-heading" className="text-small font-semibold uppercase tracking-wide text-muted-foreground">
          What you get
        </h2>
        <ul className="mt-3 divide-y divide-border rounded-card border border-border bg-surface">
          {HOW.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3 p-4">
              <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
              <div>
                <p className="text-body font-semibold text-foreground">{title}</p>
                <p className="text-small text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-auto pt-12 text-caption text-muted-foreground">
        Works with YouTube videos and Shorts. Instagram Reels are coming next. Times assume a home
        gas stove.
      </footer>
    </main>
  );
}
