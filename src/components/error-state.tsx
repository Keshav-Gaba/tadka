import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ErrorAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

/** Icon, plain headline, one sentence of cause, a primary next action and an optional secondary one. */
export function ErrorState({
  icon: Icon,
  title,
  body,
  primary,
  secondary,
  tone = "neutral",
  className,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  primary?: ErrorAction;
  secondary?: ErrorAction;
  tone?: "neutral" | "danger" | "estimate";
  className?: string;
}) {
  const action = (a: ErrorAction, variant: "primary" | "secondary") =>
    a.href ? (
      <Button asChild variant={variant} size="lg" className="w-full sm:w-auto">
        <Link href={a.href}>{a.label}</Link>
      </Button>
    ) : (
      <Button variant={variant} size="lg" className="w-full sm:w-auto" onClick={a.onClick}>
        {a.label}
      </Button>
    );
  return (
    <div role="alert" className={cn("flex flex-col items-start gap-4", className)}>
      <span
        className={cn(
          "grid size-12 place-items-center rounded-full",
          tone === "danger" && "bg-danger-bg text-danger",
          tone === "estimate" && "bg-estimate-bg text-estimate",
          tone === "neutral" && "bg-surface-muted text-muted-foreground",
        )}
      >
        <Icon className="size-6" aria-hidden />
      </span>
      <div>
        <h2 className="font-display text-title font-semibold text-foreground">{title}</h2>
        <p className="mt-1 max-w-[60ch] text-body text-muted-foreground">{body}</p>
      </div>
      {(primary || secondary) && (
        <div className="flex w-full flex-col gap-2 sm:flex-row">
          {primary && action(primary, "primary")}
          {secondary && action(secondary, "secondary")}
        </div>
      )}
    </div>
  );
}
