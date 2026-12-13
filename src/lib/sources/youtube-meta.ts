import "server-only";
import { parseIsoDuration } from "./iso-duration";

/**
 * Stage 1 (free metadata, no AI). Primary: YouTube Data API v3 videos.list (needs YOUTUBE_API_KEY):
 * title, channel, description, duration, embeddable, aspect (player.embedWidth/Height).
 * Fallback without a key: oEmbed (title, channel, thumbnail; no description or duration)
 * plus a HEAD-style check of /shorts/{id} (200 = Short, 303 = regular video) for the aspect.
 */

export interface YouTubeMeta {
  videoId: string;
  title: string | null;
  author: string | null;
  authorUrl: string | null;
  description: string | null;
  durationSec: number | null;
  thumbnailUrl: string | null;
  vertical: boolean;
  embeddable: boolean | null;
  isLive: boolean;
  via: "data_api" | "oembed";
}

export type MetaResult = { ok: true; meta: YouTubeMeta } | { ok: false; code: "unavailable" | "fetch_failed" };

const TIMEOUT = 8_000;

interface DataApiItem {
  snippet?: {
    title?: string;
    channelTitle?: string;
    channelId?: string;
    description?: string;
    liveBroadcastContent?: string;
    thumbnails?: Record<string, { url: string; width?: number; height?: number }>;
  };
  contentDetails?: { duration?: string };
  player?: { embedWidth?: string | number; embedHeight?: string | number };
  status?: { embeddable?: boolean; privacyStatus?: string };
}

async function viaDataApi(videoId: string, key: string): Promise<MetaResult | null> {
  const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,player,status&maxWidth=360&id=${encodeURIComponent(videoId)}&key=${key}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) }).catch(() => null);
  if (!res || !res.ok) return null; // quota or key problem: fall back to oEmbed
  const json = (await res.json().catch(() => null)) as { items?: DataApiItem[] } | null;
  const it = json?.items?.[0];
  if (!it) return { ok: false, code: "unavailable" };
  const sn = it.snippet ?? {};
  const thumbs = sn.thumbnails ?? {};
  const w = Number(it.player?.embedWidth);
  const h = Number(it.player?.embedHeight);
  return {
    ok: true,
    meta: {
      videoId,
      title: sn.title ?? null,
      author: sn.channelTitle ?? null,
      authorUrl: sn.channelId ? `https://www.youtube.com/channel/${sn.channelId}` : null,
      description: sn.description ?? null,
      durationSec: parseIsoDuration(it.contentDetails?.duration),
      thumbnailUrl: (thumbs.maxres ?? thumbs.standard ?? thumbs.high ?? thumbs.medium ?? thumbs.default)?.url ?? null,
      vertical: w > 0 && h > w,
      embeddable: it.status?.embeddable ?? null,
      isLive: sn.liveBroadcastContent === "live" || sn.liveBroadcastContent === "upcoming",
      via: "data_api",
    },
  };
}

async function viaOEmbed(videoId: string): Promise<MetaResult> {
  const watch = `https://www.youtube.com/watch?v=${videoId}`;
  const [oe, shorts] = await Promise.all([
    fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(watch)}&format=json`, {
      signal: AbortSignal.timeout(TIMEOUT),
    }).catch(() => null),
    fetch(`https://www.youtube.com/shorts/${videoId}`, {
      method: "HEAD",
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT),
    }).catch(() => null),
  ]);
  if (!oe) return { ok: false, code: "fetch_failed" };
  // 400/401/403/404: private, deleted or embedding disabled.
  if (!oe.ok) return { ok: false, code: oe.status >= 500 ? "fetch_failed" : "unavailable" };
  const j = (await oe.json().catch(() => ({}))) as {
    title?: string;
    author_name?: string;
    author_url?: string;
    thumbnail_url?: string;
  };
  return {
    ok: true,
    meta: {
      videoId,
      title: j.title ?? null,
      author: j.author_name ?? null,
      authorUrl: j.author_url ?? null,
      description: null,
      durationSec: null,
      thumbnailUrl: j.thumbnail_url ?? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      vertical: shorts?.status === 200,
      embeddable: true,
      isLive: false,
      via: "oembed",
    },
  };
}

export async function getYouTubeMeta(videoId: string): Promise<MetaResult> {
  const key = process.env.YOUTUBE_API_KEY;
  if (key) {
    const r = await viaDataApi(videoId, key);
    if (r) return r;
  }
  return viaOEmbed(videoId);
}
