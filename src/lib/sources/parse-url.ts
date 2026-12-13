/**
 * Normalise a pasted link into { platform, videoId }.
 * Pure function: no network. Used by the Home input (live feedback) and by the
 * pipeline (stage 0, cache key `platform:videoId`).
 */

export type Platform = "youtube" | "instagram";

export type ParsedUrl =
  | { ok: true; platform: Platform; videoId: string; canonicalUrl: string }
  | { ok: false; reason: "empty" | "not_a_url" | "unsupported_site" | "no_video_id" };

const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const IG_CODE = /^[A-Za-z0-9_-]{5,64}$/;

const YT_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);
const YT_SHORT_HOSTS = new Set(["youtu.be", "www.youtu.be"]);
const IG_HOSTS = new Set([
  "instagram.com",
  "www.instagram.com",
  "m.instagram.com",
  "instagr.am",
  "www.instagr.am",
]);

/** Pulls the first http(s)-looking token out of pasted text ("Check this out https://..."). */
function extractUrlish(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/https?:\/\/\S+/i);
  if (match) return match[0];
  // Bare host without scheme: "youtu.be/abc", "www.instagram.com/reel/xyz"
  const first = trimmed.split(/\s+/)[0];
  if (/^[\w.-]+\.[a-z]{2,}\//i.test(first)) return `https://${first}`;
  return null;
}

export function parseVideoUrl(input: string): ParsedUrl {
  if (!input || !input.trim()) return { ok: false, reason: "empty" };
  const urlish = extractUrlish(input);
  if (!urlish) return { ok: false, reason: "not_a_url" };

  let url: URL;
  try {
    url = new URL(urlish);
  } catch {
    return { ok: false, reason: "not_a_url" };
  }

  const host = url.hostname.toLowerCase();
  const segments = url.pathname.split("/").filter(Boolean);

  if (YT_SHORT_HOSTS.has(host)) {
    const id = segments[0];
    return id && YT_ID.test(id) ? youtube(id) : { ok: false, reason: "no_video_id" };
  }

  if (YT_HOSTS.has(host)) {
    const v = url.searchParams.get("v");
    if (segments[0] === "watch") {
      return v && YT_ID.test(v) ? youtube(v) : { ok: false, reason: "no_video_id" };
    }
    if (["shorts", "live", "embed", "v", "e"].includes(segments[0] ?? "")) {
      const id = segments[1];
      return id && YT_ID.test(id) ? youtube(id) : { ok: false, reason: "no_video_id" };
    }
    // e.g. /attribution_link?u=/watch?v=..., or a playlist URL with v=
    if (v && YT_ID.test(v)) return youtube(v);
    return { ok: false, reason: "no_video_id" };
  }

  if (IG_HOSTS.has(host)) {
    // /reel/{code}, /reels/{code}, /p/{code}, /tv/{code}, also /{username}/reel/{code}
    const idx = segments.findIndex((s) => ["reel", "reels", "p", "tv"].includes(s));
    const code = idx >= 0 ? segments[idx + 1] : undefined;
    return code && IG_CODE.test(code)
      ? {
          ok: true,
          platform: "instagram",
          videoId: code,
          canonicalUrl: `https://www.instagram.com/reel/${code}/`,
        }
      : { ok: false, reason: "no_video_id" };
  }

  return { ok: false, reason: "unsupported_site" };
}

function youtube(id: string): ParsedUrl {
  return {
    ok: true,
    platform: "youtube",
    videoId: id,
    canonicalUrl: `https://www.youtube.com/watch?v=${id}`,
  };
}

/** Lightweight platform hint for the input icon while the user is still typing. */
export function detectPlatform(input: string): Platform | null {
  const parsed = parseVideoUrl(input);
  if (parsed.ok) return parsed.platform;
  const s = input.toLowerCase();
  if (/youtu/.test(s)) return "youtube";
  if (/instagr/.test(s)) return "instagram";
  return null;
}
