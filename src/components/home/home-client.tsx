"use client";

import { useRouter } from "next/navigation";
import { LinkInput } from "@/components/link-input";

/** A valid link goes straight to the Processing screen. */
export function HomeClient() {
  const router = useRouter();
  return <LinkInput onSubmit={(p) => router.push(`/new?url=${encodeURIComponent(p.canonicalUrl)}`)} />;
}
