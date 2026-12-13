"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { LinkInput } from "@/components/link-input";
import type { ParsedUrl } from "@/lib/sources/parse-url";

type Valid = Extract<ParsedUrl, { ok: true }>;

/**
 * Phase 0: the pipeline isn't wired yet, so a valid link gets an honest notice.
 * Phase 2 replaces this with navigation to the Processing screen.
 */
export function HomeClient() {
  const [pending, setPending] = useState<Valid | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <LinkInput onSubmit={setPending} />
      {pending && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-card border border-border bg-info-bg p-4 text-info"
        >
          <Info className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div className="text-small">
            <p className="font-semibold">
              That&apos;s a valid {pending.platform === "youtube" ? "YouTube" : "Instagram"} link.
            </p>
            <p className="mt-0.5">
              Turning links into recipes switches on in the next build. We&apos;re testing the
              kitchen first.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
