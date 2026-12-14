"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CircleAlert, SendHorizontal, X } from "lucide-react";
import { Sheet } from "./sheet";
import { Button } from "@/components/ui/button";
import { ASK_LIMIT_PER_RECIPE, askRemaining, toAskContext } from "@/lib/ai/prompts/ask";
import { resizeToJpeg } from "@/lib/image-resize";
import type { Recipe } from "@/lib/recipe/types";
import { cn } from "@/lib/utils";

const CHIPS = ["Too salty", "Too thick", "Don't have an ingredient", "Is this done?"] as const;
const countKey = (id: string) => `tadka:ask:${id}`;

function readCount(id: string): number {
  try {
    return Number(localStorage.getItem(countKey(id)) ?? 0) || 0;
  } catch {
    return 0;
  }
}
function bump(id: string) {
  try {
    localStorage.setItem(countKey(id), String(readCount(id) + 1));
  } catch {
    /* private mode: no guard on this device, the server caps still apply */
  }
}

interface Answer {
  question: string;
  text: string;
  photo: string | null;
  state: "loading" | "streaming" | "done" | "error";
}

/** Bottom sheet: chips first, text box second, camera button. Answers stream in, 60 words at most. */
export function AskSheet({
  open,
  onOpenChange,
  recipe,
  stepN,
  mode,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  recipe: Recipe;
  stepN: number;
  mode: string | null;
}) {
  const recipeId = recipe.id;
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [used, setUsed] = useState(0);
  const abort = useRef<AbortController | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) setUsed(readCount(recipeId));
    else abort.current?.abort();
  }, [open, recipeId]);

  // A new step starts a fresh conversation.
  useEffect(() => {
    setAnswer(null);
    setPhoto(null);
    setText("");
  }, [stepN]);

  const remaining = askRemaining(used);
  const busy = answer?.state === "loading" || answer?.state === "streaming";

  async function ask(question: string) {
    const q = question.trim();
    if ((!q && !photo) || busy || remaining === 0) return;
    abort.current?.abort();
    const ctl = new AbortController();
    abort.current = ctl;
    const sentPhoto = photo;
    setAnswer({ question: q || "Does this look right?", text: "", photo: sentPhoto, state: "loading" });
    setText("");
    setPhoto(null);
    bump(recipeId);
    setUsed(readCount(recipeId));
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipeId, stepN, message: q, context: toAskContext(recipe, stepN), mode, image: sentPhoto }),
        signal: ctl.signal,
      });
      if (!res.ok || !res.body) {
        const j = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
        throw new Error(j?.error?.message ?? "Something went wrong.");
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setAnswer((a) => (a ? { ...a, text: acc, state: "streaming" } : a));
      }
      setAnswer((a) => (a ? { ...a, text: acc.trim(), state: "done" } : a));
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setAnswer((a) =>
        a ? { ...a, text: (e as Error).message || "Something went wrong.", state: "error" } : a,
      );
    }
  }

  async function onFile(file: File | undefined) {
    setPhotoError(null);
    if (!file) return;
    try {
      setPhoto(await resizeToJpeg(file));
    } catch {
      setPhotoError("We couldn't read that photo. Try taking it again.");
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Ask">
      <div className="flex flex-col gap-4 pb-2">
        <ul aria-label="Quick questions" className="flex flex-wrap gap-2">
          {CHIPS.map((c) => (
            <li key={c}>
              <button
                type="button"
                disabled={busy || remaining === 0}
                onClick={() => ask(c)}
                className="min-h-12 rounded-chip border border-border bg-surface px-4 text-body font-medium text-foreground hover:bg-surface-muted focus-visible:outline-3 focus-visible:outline-ring disabled:opacity-50"
              >
                {c}
              </button>
            </li>
          ))}
        </ul>

        {photo && (
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
            <img src={photo} alt="Your photo, ready to send" className="size-16 rounded-button border border-border object-cover" />
            <Button variant="ghost" size="md" onClick={() => setPhoto(null)}>
              <X aria-hidden /> Remove photo
            </Button>
          </div>
        )}
        {photoError && (
          <p role="alert" className="text-small text-danger">
            {photoError}
          </p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void ask(text);
          }}
          className="flex items-end gap-2"
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <Button
            type="button"
            variant="secondary"
            size="icon"
            aria-label="Add a photo of your pan"
            disabled={busy || remaining === 0}
            onClick={() => fileRef.current?.click()}
          >
            <Camera aria-hidden />
          </Button>
          <label className="flex-1">
            <span className="sr-only">Your question</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void ask(text);
                }
              }}
              rows={1}
              maxLength={400}
              placeholder="Ask about this step"
              className="block min-h-12 w-full resize-none rounded-button border border-border bg-surface-muted px-3 py-3 text-body text-foreground placeholder:text-muted-foreground focus:border-ring focus:bg-surface focus-visible:outline-none"
            />
          </label>
          <Button type="submit" size="icon" aria-label="Send" disabled={busy || remaining === 0 || (!text.trim() && !photo)}>
            <SendHorizontal aria-hidden />
          </Button>
        </form>

        <div aria-live="polite" className="min-h-4">
          {answer && (
            <div className="flex flex-col gap-2">
              <p className="self-end rounded-card bg-surface-muted px-3 py-2 text-small text-foreground">
                {answer.photo && (
                  // eslint-disable-next-line @next/next/no-img-element -- local data URL preview
                  <img src={answer.photo} alt="Photo you sent" className="mb-2 h-20 rounded-button object-cover" />
                )}
                {answer.question}
              </p>
              <div
                className={cn(
                  "rounded-card border p-4 text-body-lg text-foreground",
                  answer.state === "error" ? "border-danger/30 bg-danger-bg text-danger" : "border-border bg-surface",
                )}
                data-testid="ask-answer"
              >
                {answer.state === "loading" ? (
                  <span className="flex items-center gap-2 text-muted-foreground" role="status">
                    <span className="size-2 animate-pulse rounded-full bg-primary motion-reduce:animate-none" aria-hidden />
                    Thinking about this step&hellip;
                  </span>
                ) : (
                  <>
                    {answer.state === "error" && <CircleAlert className="mb-1 size-5" aria-hidden />}
                    {answer.text}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1 text-caption text-muted-foreground">
          <p>Answers use this recipe and step. They are a guide, not a guarantee that food is cooked or safe.</p>
          <p>Photo answers are a guide. Photos are not saved.</p>
          {remaining === 0 ? (
            <p className="font-medium text-estimate">
              You&apos;ve used all {ASK_LIMIT_PER_RECIPE} questions for this recipe in this demo.
            </p>
          ) : remaining <= 5 ? (
            <p>{remaining} questions left for this recipe in this demo.</p>
          ) : null}
        </div>
      </div>
    </Sheet>
  );
}
