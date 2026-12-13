"use client";

import { Dialog } from "radix-ui";
import { X } from "lucide-react";

/** Bottom sheet (radius 24 on top, one soft shadow, 250 ms slide). Closes on Esc, scrim tap or the button. */
export function Sheet({
  open,
  onOpenChange,
  title,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40 data-[state=open]:animate-in data-[state=open]:fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85dvh] w-full max-w-reading flex-col rounded-t-sheet bg-surface shadow-sheet outline-none duration-250 data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom motion-reduce:slide-in-from-bottom-0 motion-reduce:slide-out-to-bottom-0"
        >
          <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-4 sm:px-6">
            <Dialog.Title className="font-display text-title font-semibold text-foreground">{title}</Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="grid size-12 place-items-center rounded-button text-foreground outline-none hover:bg-surface-muted focus-visible:outline-3 focus-visible:outline-ring"
            >
              <X className="size-6" aria-hidden />
            </Dialog.Close>
          </div>
          <div className="overflow-y-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
