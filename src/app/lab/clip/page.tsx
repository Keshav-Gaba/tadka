import type { Metadata } from "next";
import { Suspense } from "react";
import { ClipLab } from "./clip-lab";

export const metadata: Metadata = {
  title: "Clip lab",
  robots: { index: false, follow: false },
};

/** Spike 3 (Phase 0): does a muted, inline, looping YouTube range + wake lock work on phones? */
export default function ClipLabPage() {
  return (
    <main className="mx-auto w-full max-w-[720px] px-4 py-6 sm:px-6">
      <p className="text-caption font-semibold uppercase tracking-wide text-info">Lab · Spike 3</p>
      <h1 className="mt-1 font-display text-title font-semibold">Clip loop and screen wake</h1>
      <Suspense fallback={<div className="mt-4 aspect-video animate-pulse rounded-card bg-surface-muted" />}>
        <ClipLab />
      </Suspense>
    </main>
  );
}
