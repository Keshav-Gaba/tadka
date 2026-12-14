"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, CircleAlert, ClipboardPaste, Link2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InstagramGlyph, YouTubeGlyph } from "@/components/brand-icons";
import { detectPlatform, parseVideoUrl, type ParsedUrl } from "@/lib/sources/parse-url";
import { cn } from "@/lib/utils";

type Valid = Extract<ParsedUrl, { ok: true }>;

const noopSubscribe = () => () => {};

const MESSAGES: Record<Extract<ParsedUrl, { ok: false }>["reason"], string> = {
  empty: "Paste a YouTube link to start.",
  not_a_url: "That doesn't look like a link. Paste a YouTube link.",
  unsupported_site: "We only support YouTube links for now.",
  no_video_id: "This link doesn't point to a single video. Open the video and copy its link.",
};

/**
 * LinkInput (design-system.md section 3): 52px input, paste button,
 * auto-detected platform icon, inline validation, submit with Enter.
 */
export function LinkInput({
  onSubmit,
  busy = false,
}: {
  onSubmit: (parsed: Valid) => void;
  busy?: boolean;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const canPaste = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator.clipboard?.readText === "function",
    () => false,
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const errorId = useId();
  const platform = detectPlatform(value);

  useEffect(() => {
    // Autofocus on desktop only; on phones it would pop the keyboard over the page.
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  }, []);

  /** Paste only fills the field and checks it; processing starts on "Make recipe" or Enter. */
  function validate(raw: string) {
    const parsed = parseVideoUrl(raw);
    setError(parsed.ok ? null : MESSAGES[parsed.reason]);
  }

  function submit(raw: string) {
    const parsed = parseVideoUrl(raw);
    if (!parsed.ok) {
      setError(MESSAGES[parsed.reason]);
      inputRef.current?.focus();
      return;
    }
    setError(null);
    onSubmit(parsed);
  }

  async function paste() {
    try {
      const text = await navigator.clipboard.readText();
      setValue(text.trim());
      validate(text);
      inputRef.current?.focus();
    } catch {
      // Permission denied or unsupported: fall back to the keyboard paste.
      inputRef.current?.focus();
    }
  }

  const PlatformIcon =
    platform === "youtube" ? YouTubeGlyph : platform === "instagram" ? InstagramGlyph : Link2;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit(value);
      }}
      className="w-full"
    >
      <label htmlFor={inputId} className="sr-only">
        YouTube link
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div
          className={cn(
            "flex h-13 flex-1 items-center gap-2 rounded-chip border bg-surface-muted pl-4 pr-0.5 transition-colors focus-within:border-ring focus-within:bg-surface",
            error ? "border-danger" : "border-border",
          )}
        >
          <PlatformIcon
            className={cn(
              "size-5 shrink-0",
              platform ? "text-foreground" : "text-muted-foreground",
            )}
          />
          <input
            ref={inputRef}
            id={inputId}
            type="url"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            placeholder="Paste a YouTube link"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
            onPaste={(e) => {
              const text = e.clipboardData.getData("text");
              e.preventDefault();
              setValue(text.trim());
              validate(text);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="h-full min-w-0 flex-1 bg-transparent text-body text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none"
          />
          {value ? (
            <button
              type="button"
              onClick={() => {
                setValue("");
                setError(null);
                inputRef.current?.focus();
              }}
              aria-label="Clear link"
              className="grid size-12 shrink-0 place-items-center rounded-chip text-muted-foreground hover:bg-surface hover:text-foreground"
            >
              <X className="size-5" aria-hidden />
            </button>
          ) : canPaste ? (
            <button
              type="button"
              onClick={paste}
              aria-label="Paste link"
              className="inline-flex h-12 min-w-12 shrink-0 items-center justify-center gap-1.5 rounded-chip px-3 text-small font-semibold text-primary hover:bg-surface"
            >
              <ClipboardPaste className="size-5 sm:size-4" aria-hidden />
              <span className="hidden sm:inline">Paste</span>
            </button>
          ) : null}
        </div>
        <Button type="submit" size="lg" loading={busy} className="sm:w-auto">
          Make recipe
          <ArrowRight aria-hidden />
        </Button>
      </div>
      <p
        id={errorId}
        role="alert"
        className={cn(
          "mt-2 flex min-h-5 items-start gap-1.5 text-small text-danger",
          !error && "invisible",
        )}
      >
        {error && (
          <>
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            {error}
          </>
        )}
      </p>
    </form>
  );
}
