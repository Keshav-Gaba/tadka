"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { loadYouTubeApi, type YTPlayer } from "@/lib/youtube/iframe-api";
import { useKeepAwake } from "@/lib/hooks/use-keep-awake";

// Default: Your Food Lab, "Dal Tadka Recipe | Restaurant Style Double Dal Tadka".
const DEFAULT = { v: "yHLSvkxrKg0", start: 60, end: 72 };

const noopSubscribe = () => () => {};

export function ClipLab() {
  const params = useSearchParams();
  const videoId = params.get("v") ?? DEFAULT.v;
  const start = Number(params.get("start") ?? DEFAULT.start);
  const end = Number(params.get("end") ?? DEFAULT.end);

  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const [state, setState] = useState("loading player");
  const [loops, setLoops] = useState(0);
  const [muted, setMuted] = useState(true);
  const [now, setNow] = useState(0);
  const [recoveries, setRecoveries] = useState(0);
  const ua = useSyncExternalStore(noopSubscribe, () => navigator.userAgent, () => "");
  const nosleep = params.get("nosleep");
  const keepAwake = useKeepAwake(true, {
    videoMuted: nosleep === "muted",
    strategy:
      nosleep === "lock-only" || nosleep === "video-only" || nosleep === "both" ? nosleep : "auto",
  });
  const mutedRef = useRef(true);
  const lastLoopRef = useRef(0);

  /** Reload the range from scratch. Seeking a stream iOS tore down while locked just hangs. */
  const reload = useCallback(() => {
    const p = playerRef.current;
    if (!p) return;
    p.loadVideoById({ videoId, startSeconds: start, endSeconds: end });
    if (mutedRef.current) p.mute();
  }, [videoId, start, end]);

  const countLoop = () => {
    const now = Date.now();
    if (now - lastLoopRef.current > 1000) setLoops((n) => n + 1);
    lastLoopRef.current = now;
  };

  // Player + loop
  useEffect(() => {
    let cancelled = false;
    let poll: ReturnType<typeof setInterval> | undefined;
    const stateRef = { current: -1 };
    const stateSince = { current: Date.now() };
    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !hostRef.current) return;
        const el = document.createElement("div");
        hostRef.current.replaceChildren(el);
        playerRef.current = new YT.Player(el, {
          width: "100%",
          height: "100%",
          videoId,
          playerVars: {
            playsinline: 1,
            mute: 1,
            autoplay: 1,
            controls: 0,
            rel: 0,
            disablekb: 1,
            start: Math.floor(start),
            end: Math.ceil(end),
          },
          events: {
            onReady: (e) => {
              e.target.mute();
              e.target.loadVideoById({ videoId, startSeconds: start, endSeconds: end });
              setState("ready");
            },
            onStateChange: (e) => {
              const names: Record<number, string> = { [-1]: "unstarted", 0: "ended", 1: "playing", 2: "paused", 3: "buffering", 5: "cued" };
              setState(names[e.data] ?? String(e.data));
              stateRef.current = e.data;
              stateSince.current = Date.now();
              if (e.data === 0) {
                countLoop();
                e.target.seekTo(start, true);
                e.target.playVideo();
              }
            },
            onError: (e) => setState(`player error ${e.data}`),
          },
        });
        // Belt and braces: some browsers overshoot endSeconds; re-seek ourselves.
        poll = setInterval(() => {
          const p = playerRef.current;
          if (!p?.getCurrentTime) return;
          const t = p.getCurrentTime();
          setNow(t);
          if (t >= end) {
            countLoop();
            p.seekTo(start, true);
          }
          // Watchdog: stuck buffering for 3 s while visible -> reload the range.
          if (
            document.visibilityState === "visible" &&
            stateRef.current === 3 &&
            Date.now() - stateSince.current > 3000
          ) {
            stateSince.current = Date.now();
            setRecoveries((n) => n + 1);
            p.loadVideoById({ videoId, startSeconds: start, endSeconds: end });
            if (mutedRef.current) p.mute();
          }
        }, 250);
      })
      .catch((err: Error) => setState(err.message));
    return () => {
      cancelled = true;
      if (poll) clearInterval(poll);
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [videoId, start, end]);

  // Coming back from lock screen or another app: reload the range.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      setRecoveries((n) => n + 1);
      reload();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [reload]);

  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className="relative aspect-video w-full overflow-hidden rounded-card bg-surface-muted">
        <div ref={hostRef} className="absolute inset-0 [&_iframe]:size-full" />
      </div>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={reload}>
          <RotateCcw aria-hidden /> Replay
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            const p = playerRef.current;
            if (!p) return;
            if (muted) p.unMute();
            else p.mute();
            mutedRef.current = !muted;
            setMuted(!muted);
          }}
        >
          {muted ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
          {muted ? "Sound on" : "Sound off"}
        </Button>
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-card border border-border bg-surface p-4 text-small">
        <dt className="text-muted-foreground">Range</dt>
        <dd className="tabular-nums">{videoId} · {start}s to {end}s</dd>
        <dt className="text-muted-foreground">Player</dt>
        <dd>{state}</dd>
        <dt className="text-muted-foreground">Time</dt>
        <dd className="tabular-nums">{now.toFixed(1)}s</dd>
        <dt className="text-muted-foreground">Loops</dt>
        <dd className="tabular-nums" data-testid="loops">{loops}</dd>
        <dt className="text-muted-foreground">Recoveries</dt>
        <dd className="tabular-nums">{recoveries}</dd>
        <dt className="text-muted-foreground">Keep awake</dt>
        <dd data-testid="wake">
          strategy {keepAwake.strategy}
          {nosleep === "muted" && " (muted video)"}
        </dd>
        <dt className="text-muted-foreground">Wake lock</dt>
        <dd data-testid="lock">
          {keepAwake.lockHeld ? "held" : "not held"}
          {keepAwake.lockReleasedAt && ` · released at ${keepAwake.lockReleasedAt}`}
        </dd>
        <dt className="text-muted-foreground">Video trick</dt>
        <dd data-testid="video">{keepAwake.videoPlaying ? "playing" : "not playing"}</dd>
        {keepAwake.detail && (
          <>
            <dt className="text-muted-foreground">Note</dt>
            <dd className="text-caption">{keepAwake.detail}</dd>
          </>
        )}
        <dt className="text-muted-foreground">Browser</dt>
        <dd className="break-all text-caption text-muted-foreground">{ua}</dd>
      </dl>

      <p className="text-small text-muted-foreground">
        What to check: tap Replay once (a tap is needed to start). The screen should not dim for 2
        minutes. If it dims, note the Wake lock and Video trick rows. After unlocking, the clip
        restarts from its first second by itself. Variants: ?nosleep=lock-only, ?nosleep=video-only,
        ?nosleep=muted. Another range: ?v=ID&amp;start=10&amp;end=20.
      </p>
    </div>
  );
}
