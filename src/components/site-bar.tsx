import Link from "next/link";
import { APP_NAME } from "@/lib/config";
import { cn } from "@/lib/utils";

/** Slim top bar with the wordmark (a link home). Used on Processing and Recipe. */
export function SiteBar({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("mx-auto flex w-full max-w-reading items-center justify-between px-4 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-6", className)}>
      <Link
        href="/"
        className="-ml-2 inline-flex min-h-12 items-center rounded-button px-2 font-display text-title font-semibold tracking-tight text-primary"
      >
        {APP_NAME}
      </Link>
      {children}
    </div>
  );
}
