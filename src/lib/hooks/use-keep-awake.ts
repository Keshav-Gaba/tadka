"use client";

import { useEffect, useState } from "react";
import { mp4, webm } from "nosleep.js/src/media.js";

/**
 * Keep the screen on while `active` (Cook mode). See DECISIONS D-10.
 *
 * Two mechanisms:
 *  - Screen Wake Lock API.
 *  - A tiny looping inline video (media from NoSleep.js, MIT): the long-standing iOS trick.
 *
 * Strategy "auto": on iOS run BOTH (Chrome for iOS granted a wake lock and still dimmed,
 * Spike 3, 14 Dec 2026); elsewhere use the lock and fall back to the video if refused.
 * Both may need a user gesture, so we retry on every tap; on touch screens only
 * touchend/click count as gestures (pointerdown does not).
 */

export type KeepAwakeStrategy = "auto" | "both" | "lock-only" | "video-only";

export interface KeepAwakeStatus {
  lockHeld: boolean;
  videoPlaying: boolean;
  lockReleasedAt: string | null;
  detail: string | null;
  strategy: Exclude<KeepAwakeStrategy, "auto">;
}

function isIOS() {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

export function useKeepAwake(
  active: boolean,
  opts: { videoMuted?: boolean; strategy?: KeepAwakeStrategy } = {},
): KeepAwakeStatus {
  const videoMuted = opts.videoMuted ?? false;
  const requested = opts.strategy ?? "auto";
  const [status, setStatus] = useState<KeepAwakeStatus>({
    lockHeld: false,
    videoPlaying: false,
    lockReleasedAt: null,
    detail: null,
    strategy: requested === "auto" ? "both" : requested,
  });

  useEffect(() => {
    if (!active) return;
    const strategy: KeepAwakeStatus["strategy"] =
      requested !== "auto" ? requested : isIOS() ? "both" : "lock-only";
    const wantLock = strategy !== "video-only";
    const wantVideoAlways = strategy === "both" || strategy === "video-only";

    let disposed = false;
    let sentinel: WakeLockSentinel | null = null;
    let video: HTMLVideoElement | null = null;
    let releasedAt: string | null = null;
    let detail: string | null = null;
    let lockRefused = false;

    const publish = () => {
      if (disposed) return;
      setStatus({
        lockHeld: !!sentinel && !sentinel.released,
        videoPlaying: !!video && !video.paused,
        lockReleasedAt: releasedAt,
        detail,
        strategy,
      });
    };

    const getVideo = () => {
      if (video) return video;
      const v = document.createElement("video");
      v.setAttribute("playsinline", "");
      v.setAttribute("aria-hidden", "true");
      v.setAttribute("title", "Keep screen on");
      v.muted = videoMuted;
      // Tiny but not fully transparent: some engines skip media that can't be seen.
      v.style.cssText =
        "position:fixed;width:2px;height:2px;opacity:0.01;pointer-events:none;bottom:0;left:0;z-index:-1";
      for (const [type, src] of [["webm", webm], ["mp4", mp4]] as const) {
        const s = document.createElement("source");
        s.src = src;
        s.type = `video/${type}`;
        v.appendChild(s);
      }
      v.addEventListener("loadedmetadata", () => {
        if (v.duration <= 1) v.loop = true;
        else
          v.addEventListener("timeupdate", () => {
            if (v.currentTime > 0.5) v.currentTime = Math.random() * 0.5;
          });
      });
      document.body.appendChild(v);
      video = v;
      return v;
    };

    const ensureLock = async () => {
      if (!wantLock || !("wakeLock" in navigator) || (sentinel && !sentinel.released)) return;
      try {
        const s = await navigator.wakeLock.request("screen");
        if (disposed) return void s.release();
        sentinel = s;
        lockRefused = false;
        if (detail?.startsWith("wake lock")) detail = null;
        s.addEventListener("release", () => {
          releasedAt = new Date().toLocaleTimeString();
          publish();
        });
      } catch (err) {
        lockRefused = true;
        detail = `wake lock refused: ${(err as Error).name}`;
      }
    };

    const ensureVideo = async () => {
      const needVideo =
        wantVideoAlways || lockRefused || (wantLock && !("wakeLock" in navigator));
      if (!needVideo) return;
      const v = getVideo();
      if (!v.paused) return;
      try {
        await v.play();
        if (detail?.startsWith("video")) detail = null;
      } catch (err) {
        detail = `video refused: ${(err as Error).name}; tap the screen to retry`;
      }
    };

    const ensure = async () => {
      if (disposed || document.visibilityState !== "visible") return;
      await ensureLock();
      await ensureVideo();
      publish();
    };

    const onGesture = () => void ensure();
    const onVisible = () => {
      if (document.visibilityState === "visible") void ensure();
    };
    // Re-check every 2 s: catches silent releases and paused video.
    const tick = setInterval(() => {
      publish();
      if (!disposed && ((wantLock && sentinel?.released) || (video && video.paused && (wantVideoAlways || lockRefused)))) {
        void ensure();
      }
    }, 2000);

    void ensure();
    document.addEventListener("visibilitychange", onVisible);
    document.addEventListener("click", onGesture, true);
    document.addEventListener("touchend", onGesture, true);
    return () => {
      disposed = true;
      clearInterval(tick);
      document.removeEventListener("visibilitychange", onVisible);
      document.removeEventListener("click", onGesture, true);
      document.removeEventListener("touchend", onGesture, true);
      void sentinel?.release();
      video?.pause();
      video?.remove();
    };
  }, [active, videoMuted, requested]);

  return status;
}
