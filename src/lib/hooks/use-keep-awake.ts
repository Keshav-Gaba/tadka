"use client";

import { useEffect, useState } from "react";
import { mp4, webm } from "nosleep.js/src/media.js";

/**
 * Keep the screen on while `active` (Cook mode).
 * 1. Screen Wake Lock API.
 * 2. If it's missing or refused (seen on Chrome for iOS: NotAllowedError), play a tiny
 *    looping video, the long-standing way to stop iOS dimming. Media from NoSleep.js (MIT).
 * Both need a user gesture on some browsers, so we retry on every tap until one holds.
 * On touch screens only touchend/click count as gestures (pointerdown does not).
 */

export type KeepAwakeMethod = "pending" | "wake-lock" | "video" | "blocked" | "unsupported";

export function useKeepAwake(active: boolean, opts: { videoMuted?: boolean } = {}) {
  const [method, setMethod] = useState<KeepAwakeMethod>("pending");
  const [detail, setDetail] = useState<string | null>(null);
  const videoMuted = opts.videoMuted ?? false;

  useEffect(() => {
    if (!active) return;
    let disposed = false;
    let sentinel: WakeLockSentinel | null = null;
    let video: HTMLVideoElement | null = null;

    const getVideo = () => {
      if (video) return video;
      const v = document.createElement("video");
      v.setAttribute("playsinline", "");
      v.setAttribute("aria-hidden", "true");
      v.setAttribute("title", "Keep screen on");
      v.muted = videoMuted;
      v.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;bottom:0;left:0";
      for (const [type, src] of [["webm", webm], ["mp4", mp4]] as const) {
        const s = document.createElement("source");
        s.src = src;
        s.type = `video/${type}`;
        v.appendChild(s);
      }
      // The mp4 is longer than 1 s: keep it inside its first half-second instead of ending.
      v.addEventListener("loadedmetadata", () => {
        if (v.duration <= 1) v.loop = true;
        else v.addEventListener("timeupdate", () => { if (v.currentTime > 0.5) v.currentTime = Math.random() * 0.5; });
      });
      document.body.appendChild(v);
      video = v;
      return v;
    };

    const held = () => (sentinel && !sentinel.released) || (video && !video.paused);

    const ensure = async () => {
      if (disposed || held() || document.visibilityState !== "visible") return;
      if ("wakeLock" in navigator) {
        try {
          const s = await navigator.wakeLock.request("screen");
          if (disposed) return void s.release();
          sentinel = s;
          video?.pause();
          setMethod("wake-lock");
          setDetail(null);
          s.addEventListener("release", () => {
            if (!disposed) setMethod("pending");
          });
          return;
        } catch (err) {
          setDetail(`wake lock refused (${(err as Error).name}), trying video`);
        }
      }
      try {
        await getVideo().play();
        if (!disposed) setMethod("video");
      } catch (err) {
        if (!disposed) {
          setMethod("blocked");
          setDetail(`video refused (${(err as Error).name}); tap the screen to retry`);
        }
      }
    };

    const onGesture = () => void ensure();
    const onVisible = () => {
      if (document.visibilityState === "visible") void ensure();
    };
    void ensure();
    document.addEventListener("visibilitychange", onVisible);
    document.addEventListener("click", onGesture, true);
    document.addEventListener("touchend", onGesture, true);
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", onVisible);
      document.removeEventListener("click", onGesture, true);
      document.removeEventListener("touchend", onGesture, true);
      void sentinel?.release();
      video?.pause();
      video?.remove();
    };
  }, [active, videoMuted]);

  return { method, detail };
}
