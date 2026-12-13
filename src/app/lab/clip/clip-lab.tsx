"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { loadYouTubeApi, type YTPlayer } from "@/lib/youtube/iframe-api";

// Default: Your Food Lab, "Dal Tadka Recipe | Restaurant Style Double Dal Tadka".
const DEFAULT = { v: "yHLSvkxrKg0", start: 60, end: 72 };

const noopSubscribe = () => () => {};

type WakeState = "unsupported" | "requesting" | "on" | "released" | `error: ${string}`;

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
  const [wake, setWake] = useState<WakeState>("requesting");
  const ua = useSyncExternalStore(noopSubscribe, () => navigator.userAgent, () => "");
  const wakeSupported = useSyncExternalStore(noopSubscribe, () => "wakeLock" in navigator, () => true);

  const restart = useCallback(() => {
    const p = playerRef.current;
    if (!p) return;
    p.seekTo(start, true);
    p.playVideo();
  }, [start]);

  // Player + loop
  useEffect(() => {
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
              if (e.data === 0) {
                setLoops((n) => n + 1);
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
            setLoops((n) => n + 1);
            p.seekTo(start, true);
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

  // Wake lock, re-acquired when the tab becomes visible again.
  useEffect(() => {
    if (!("wakeLock" in navigator)) return;
    let sentinel: WakeLockSentinel | null = null;
    const acquire = async () => {
      try {
        sentinel = await navigator.wakeLock.request("screen");
        setWake("on");
        sentinel.addEventListener("release", () => setWake("released"));
      } catch (err) {
        setWake(`error: ${(err as Error).name}`);
      }
    };
    const onVis = () => {
      if (document.visibilityState === "visible") void acquire();
    };
    // Some browsers only grant the lock after a user gesture: retry on the first tap.
    const onFirstTap = () => {
      if (!sentinel || sentinel.released) void acquire();
    };
    void acquire();
    document.addEventListener("visibilitychange", onVis);
    document.addEventListener("pointerdown", onFirstTap, { once: true });
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      document.removeEventListener("pointerdown", onFirstTap);
      void sentinel?.release();
    };
  }, []);

  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className="relative aspect-video w-full overflow-hidden rounded-card bg-surface-muted">
        <div ref={hostRef} className="absolute inset-0 [&_iframe]:size-full" />
      </div>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={restart}>
          <RotateCcw aria-hidden /> Replay
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            const p = playerRef.current;
            if (!p) return;
            if (muted) p.unMute();
            else p.mute();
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
        <dt className="text-muted-foreground">Wake lock</dt>
        <dd data-testid="wake">{wakeSupported ? wake : "unsupported"}</dd>
        <dt className="text-muted-foreground">Browser</dt>
        <dd className="break-all text-caption text-muted-foreground">{ua}</dd>
      </dl>

      <p className="text-small text-muted-foreground">
        What to check: the clip plays inline (not full screen) and muted, it jumps back to the start
        every 12 seconds, the loop count goes up, wake lock says &ldquo;on&rdquo;, and the screen
        doesn&apos;t dim after a couple of minutes. Try another range with ?v=ID&amp;start=10&amp;end=20.
      </p>
    </div>
  );
}
