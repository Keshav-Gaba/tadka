"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Ban, Clock, CloudOff, Hourglass, Link2Off, Lock, Radio, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ErrorState, type ErrorAction } from "@/components/error-state";
import { useKeepAwake } from "@/lib/hooks/use-keep-awake";
import { ProcessingSteps } from "./processing-steps";
import { PIPELINE_ERRORS, type PipelineErrorCode, type PipelineEvent, type StageId } from "@/lib/pipeline/errors";
import { createEventParser, StreamParseError } from "@/lib/pipeline/ndjson";
import { recipeSlug } from "@/lib/recipe/slug";
import { saveLocalRecipe } from "@/lib/recipe/local";
import { fmtClock } from "@/lib/recipe/format";

type Meta = Extract<PipelineEvent, { type: "meta" }>;

const ICONS: Record<PipelineErrorCode, LucideIcon> = {
  invalid_url: Link2Off,
  instagram_unsupported: Link2Off,
  unavailable: Lock,
  live: Radio,
  not_recipe: Ban,
  too_long: Clock,
  budget: Wallet,
  too_slow: Hourglass,
  model_failed: CloudOff,
};

/** The server ends every run by 150 s; if the connection went quiet (phone slept, proxy cut it), the client gives up at 170 s. */
const CLIENT_GIVE_UP_MS = 170_000;
const ALMOST_THERE_MS = 20_000;

export function ProcessingClient() {
  const params = useSearchParams();
  const router = useRouter();
  const url = params.get("url") ?? "";
  const dish = params.get("dish") ?? "";
  const [stage, setStage] = useState<StageId | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [error, setError] = useState<PipelineErrorCode | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState<number>(0);
  const [attempt, setAttempt] = useState(0);
  const [stageAt, setStageAt] = useState<number>(0);
  useKeepAwake(!error); // the phone must not auto-lock mid-extraction
  const started = useRef<string | null>(null);
  const ctrlRef = useRef<AbortController | null>(null);
  const finishedRef = useRef(false);
  const resumes = useRef(0);

  const openRecipe = useCallback(
    (id: string, recipe: unknown) => {
      if (recipe) saveLocalRecipe(id, recipe); // before navigating: the next page may land on another server instance
      router.replace(`/r/${recipeSlug(id)}`);
    },
    [router],
  );

  const run = useCallback(
    async (signal: AbortSignal) => {
      finishedRef.current = false;
      setStage("find");
      setError(null);
      setStartedAt(Date.now());
      try {
        const res = await fetch("/api/recipes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url, dish: dish || undefined }),
          signal,
        });
        if (!res.body) throw new Error("no body");
        const reader = res.body.getReader();
        let finished = false;
        const parser = createEventParser((e) => {
          if (finished) return;
          if (e.type === "stage") {
            setStage(e.stage);
            setStageAt(Date.now());
          } else if (e.type === "meta") setMeta(e);
          else if (e.type === "done") {
            finished = finishedRef.current = true;
            openRecipe(e.id, e.recipe);
          } else if (e.type === "error") {
            finished = finishedRef.current = true;
            setError(e.code);
          }
        });
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          parser.push(value);
          if (finished) {
            void reader.cancel().catch(() => {});
            return;
          }
        }
        parser.end();
        if (finished) return;
        setError("model_failed");
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        if (err instanceof StreamParseError) console.error("[processing]", err.message);
        setError("model_failed");
      }
    },
    [url, dish, openRecipe],
  );

  useEffect(() => {
    // Strict Mode runs effects twice in dev; one link, one request.
    const key = `${url}|${dish}#${attempt}`;
    if (started.current === key) return;
    started.current = key;
    const ctrl = new AbortController();
    ctrlRef.current = ctrl;
    void run(ctrl.signal);
  }, [url, dish, attempt, run]);

  // iOS suspends or kills a streaming fetch when the screen locks or the user switches apps mid-wait.
  // The server keeps going and caches the result, so on return we ask again: a cache hit or the in-flight run answers.
  useEffect(() => {
    let hiddenAt = 0;
    const onVisibility = () => {
      if (document.hidden) {
        hiddenAt = Date.now();
        return;
      }
      if (hiddenAt && Date.now() - hiddenAt > 3000 && !finishedRef.current && !error && resumes.current < 3) {
        resumes.current++;
        ctrlRef.current?.abort();
        setAttempt((n) => n + 1);
      }
      hiddenAt = 0;
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [error]);

  useEffect(() => {
    if (!startedAt || error) return;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n - startedAt > CLIENT_GIVE_UP_MS) {
        ctrlRef.current?.abort();
        setError("too_slow");
      }
    }, 1000);
    return () => clearInterval(t);
  }, [startedAt, error]);

  if (!url) {
    return (
      <ErrorState
        icon={Link2Off}
        title="No link to read."
        body="Paste a YouTube video or Short to get started."
        primary={{ label: "Paste a link", href: "/" }}
      />
    );
  }

  if (error) {
    const copy = PIPELINE_ERRORS[error];
    const toAction = (a: (typeof copy.actions)[number]): ErrorAction => {
      switch (a) {
        case "retry":
          return { label: "Try again", onClick: () => setAttempt((n) => n + 1) };
        case "sample":
          return { label: "See a sample recipe", href: "/#samples" };
        case "try_shorter":
          return { label: "Try a shorter video", href: "/" };
        default:
          return { label: "Try another link", href: "/" };
      }
    };
    const [p, s] = copy.actions;
    return (
      <div className="flex flex-col gap-6">
        {meta && <VideoCard meta={meta} />}
        <ErrorState
          icon={ICONS[error]}
          tone={error === "model_failed" ? "danger" : "neutral"}
          title={copy.title}
          body={copy.body}
          primary={toAction(p)}
          secondary={s ? toAction(s) : undefined}
        />
      </div>
    );
  }

  const elapsed = startedAt && now ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0;
  return (
    <div className="flex flex-col gap-6" aria-live="polite">
      {meta ? <VideoCard meta={meta} /> : <div className="aspect-video w-full animate-pulse rounded-card bg-surface-muted motion-reduce:animate-none" />}
      <div>
        <h1 className="font-display text-title font-semibold text-foreground">Making your recipe</h1>
        <p className="mt-1 text-small text-muted-foreground">
          {elapsed >= 45
            ? "Long videos take a little longer. Still working."
            : "Usually 10 to 40 seconds. You only wait the first time; after that it opens instantly."}
        </p>
      </div>
      <ProcessingSteps current={stage} almostThere={stage === "check" && now - stageAt > ALMOST_THERE_MS} />
      <div className="flex items-center justify-between text-small text-muted-foreground">
        <span className="tabular-nums">{elapsed >= 10 ? `${elapsed} s` : ""}</span>
        <Link href="/" className="inline-flex min-h-12 items-center px-2 font-medium underline-offset-4 hover:text-foreground hover:underline">
          Cancel
        </Link>
      </div>
    </div>
  );
}

function VideoCard({ meta }: { meta: Meta }) {
  return (
    <div className="flex items-center gap-3 rounded-card border border-border bg-surface p-3">
      {meta.thumbnailUrl && (
        <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-chip bg-surface-muted">
          <Image src={meta.thumbnailUrl} alt="" fill sizes="112px" className="object-cover" />
        </div>
      )}
      <div className="min-w-0">
        <p className="line-clamp-2 text-small font-semibold text-foreground">{meta.title ?? "Your video"}</p>
        <p className="truncate text-caption text-muted-foreground">
          {meta.author}
          {meta.durationSec ? ` · ${fmtClock(meta.durationSec)}` : ""}
        </p>
      </div>
    </div>
  );
}
