"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, RotateCcw, Video, Volume2, VolumeX } from "lucide-react";
import { loadYouTubeApi, type YTPlayer } from "@/lib/youtube/iframe-api";
import { cn } from "@/lib/utils";

export interface ClipRange {
  start: number;
  end: number;
}

/**
 * Loops one range of the source video, muted and inline (design-system section 3).
 * One player lives for the whole cook; steps just load a new range into it.
 * `focus` (a "Show me" tap) plays a short window around a moment, then replay returns to the step.
 */
export function StepClip({
  videoId,
  platform,
  sourceUrl,
  vertical,
  range,
  focus,
  className,
}: {
  videoId: string;
  platform: "youtube" | "instagram";
  sourceUrl: string;
  vertical: boolean;
  range: ClipRange | null;
  focus?: { sec: number; nonce: number } | null;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const activeRef = useRef<ClipRange | null>(range);
  const mutedRef = useRef(true);
  const [muted, setMuted] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [dismissed, setDismissed] = useState<number | null>(null);

  const stepKey = range ? `${range.start}-${range.end}` : "none";
  const rs = range?.start;
  const re = range?.end;
  const fs = focus && focus.nonce !== dismissed ? focus.sec : null;
  const shown = useMemo<ClipRange | null>(() => {
    if (fs !== null) return { start: Math.max(0, fs - 2), end: fs + 6 };
    return rs !== undefined && re !== undefined ? { start: rs, end: re } : null;
  }, [fs, rs, re]);

  const load = useCallback((r: ClipRange) => {
    const p = playerRef.current;
    if (!p) return;
    p.loadVideoById({ videoId, startSeconds: r.start, endSeconds: r.end });
    if (mutedRef.current) p.mute();
  }, [videoId]);

  // Keep the active range in a ref for the loop callbacks; a new range loads into the same player.
  useEffect(() => {
    activeRef.current = shown;
    if (shown && ready) load(shown);
  }, [shown, ready, load]);

  // Create the player once per video.
  const hasRange = range !== null;
  useEffect(() => {
    if (platform !== "youtube" || !hasRange) return;
    let cancelled = false;
    let poll: ReturnType<typeof setInterval> | undefined;
    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !hostRef.current) return;
        const el = document.createElement("div");
        hostRef.current.replaceChildren(el);
        playerRef.current = new YT.Player(el, {
          width: "100%",
          height: "100%",
          videoId,
          playerVars: { playsinline: 1, mute: 1, autoplay: 1, controls: 0, rel: 0, disablekb: 1, modestbranding: 1 },
          events: {
            onReady: (e) => {
              e.target.mute();
              setReady(true);
            },
            onStateChange: (e) => {
              const r = activeRef.current;
              if (e.data === 0 && r) {
                e.target.seekTo(r.start, true);
                e.target.playVideo();
              }
            },
            onError: () => setFailed(true),
          },
        });
        poll = setInterval(() => {
          const p = playerRef.current;
          const r = activeRef.current;
          if (p?.getCurrentTime && r && p.getCurrentTime() >= r.end) p.seekTo(r.start, true);
        }, 250);
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      if (poll) clearInterval(poll);
      playerRef.current?.destroy();
      playerRef.current = null;
      setReady(false);
    };
  }, [videoId, platform, hasRange]);

  // After the phone sleeps or the tab was hidden, reload the range (iOS drops the stream).
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && activeRef.current) load(activeRef.current);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [load]);

  const toggleSound = () => {
    const p = playerRef.current;
    if (!p) return;
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    if (next) p.mute();
    else p.unMute();
  };

  const replay = () => {
    if (focus) setDismissed(focus.nonce);
    if (range) {
      activeRef.current = range;
      load(range);
    }
  };

  const link = platform === "youtube" ? `${sourceUrl}${sourceUrl.includes("?") ? "&" : "?"}t=${Math.floor(range?.start ?? 0)}s` : sourceUrl;

  if (!range || platform !== "youtube" || failed) {
    return (
      <div className={cn("flex flex-col items-center justify-center gap-3 bg-surface-muted p-6 text-center", className)}>
        <Video className="size-8 text-muted-foreground" aria-hidden />
        <p className="text-small text-muted-foreground">
          {failed ? "The clip couldn't load." : "No clip for this step."} Follow the written step.
        </p>
        <a
          href={sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-12 items-center gap-2 rounded-button px-3 text-small font-semibold text-primary"
        >
          Open the original <ExternalLink className="size-4" aria-hidden />
        </a>
      </div>
    );
  }

  return (
    <div className={cn("relative flex items-center justify-center bg-black", className)} data-testid="step-clip" data-step-clip={stepKey}>
      <div className={cn("relative h-full max-w-full", vertical ? "aspect-[9/16]" : "aspect-video w-full")}>
        {/* Skeleton and poster while the player loads. */}
        <div
          className={cn("absolute inset-0 animate-pulse bg-surface-muted motion-reduce:animate-none", ready && "hidden")}
          aria-hidden
        />
        <div ref={hostRef} className="absolute inset-0 [&_iframe]:pointer-events-none [&_iframe]:size-full" />
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/70 to-transparent px-2 pb-1 pt-6 text-white">
        <div className="flex">
          <ClipButton label="Replay clip" onClick={replay}>
            <RotateCcw className="size-5" aria-hidden />
          </ClipButton>
          <ClipButton label={muted ? "Turn sound on" : "Turn sound off"} onClick={toggleSound}>
            {muted ? <VolumeX className="size-5" aria-hidden /> : <Volume2 className="size-5" aria-hidden />}
          </ClipButton>
        </div>
        <a
          href={link}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-12 items-center gap-1.5 rounded-button px-3 text-small font-semibold outline-none hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-white"
        >
          Show full video <ExternalLink className="size-4" aria-hidden />
        </a>
      </div>
    </div>
  );
}

function ClipButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-12 place-items-center rounded-button outline-none hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-white"
    >
      {children}
    </button>
  );
}
