import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Button per docs/design-system.md section 3.
 * Variants: primary, secondary (surface + border), ghost, destructive.
 * Sizes: md 44, lg 52, xl 64 (Cook mode). Radius 12. Sentence-case labels.
 */
const buttonVariants = cva(
  "relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-button border border-transparent font-semibold outline-none transition-[background-color,border-color,color,transform] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90",
        secondary: "border-border bg-surface text-foreground hover:bg-surface-muted",
        ghost: "text-foreground hover:bg-surface-muted",
        destructive: "bg-danger text-surface hover:bg-danger/90",
      },
      size: {
        md: "h-11 min-w-11 px-4 text-body [&_svg:not([class*='size-'])]:size-5",
        lg: "h-13 min-w-13 px-5 text-body-lg [&_svg:not([class*='size-'])]:size-5",
        xl: "h-16 min-w-16 px-6 text-title [&_svg:not([class*='size-'])]:size-6",
        icon: "size-12 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    loading?: boolean;
  };

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={asChild ? undefined : disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {/* Keep the width stable while loading: hide content, overlay the spinner. */}
          <span className={cn("inline-flex items-center gap-2", loading && "invisible")}>
            {children}
          </span>
          {loading && (
            <LoaderCircle aria-hidden className="absolute animate-spin" />
          )}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
