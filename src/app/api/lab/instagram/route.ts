import { parseVideoUrl } from "@/lib/sources/parse-url";

/**
 * Spike 2 (Phase 0): can a Vercel function read a public Reel via the embed page (approach A)?
 * GET /api/lab/instagram?url=<reel url>
 * Reports what came back: HTTP status, login wall, caption, video URL, and whether the mp4 is fetchable.
 * No AI, no secrets. Throwaway: replaced by a source adapter in Phase 5.
 */

export const maxDuration = 30;

const UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";

function decodeJsonString(s: string): string {
  try {
    return JSON.parse(`"${s}"`);
  } catch {
    return s;
  }
}

function decodeHtml(s: string): string {
  return s
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .trim();
}

/** The embed page sometimes nests JSON inside a JSON string, so unescape up to twice. */
function findVideoUrl(html: string): string | null {
  const variants = [html, html.replace(/\\\//g, "/"), html.replace(/\\\\/g, "\\").replace(/\\"/g, '"').replace(/\\\//g, "/")];
  for (const h of variants) {
    const m = h.match(/"video_url"\s*:\s*"([^"]+)"/);
    if (m) return decodeJsonString(m[1]).replace(/\\u0026/g, "&");
  }
  const og = html.match(/<meta[^>]+property="og:video(?::secure_url)?"[^>]+content="([^"]+)"/i);
  if (og) return decodeHtml(og[1]);
  const vid = html.match(/<video[^>]+src="([^"]+)"/i);
  return vid ? decodeHtml(vid[1]) : null;
}

function findCaption(html: string): string | null {
  const div = html.match(/<div class="Caption"[^>]*>([\s\S]*?)<div class="CaptionComments"/i);
  if (div) {
    // Drop the leading username link.
    const body = div[1].replace(/^[\s\S]*?<a[^>]*class="CaptionUsername"[^>]*>[\s\S]*?<\/a>/i, "");
    const text = decodeHtml(body);
    if (text) return text;
  }
  const json = html.match(/\\?"edge_media_to_caption\\?"[\s\S]{0,200}?\\?"text\\?"\s*:\s*\\?"((?:[^"\\]|\\.)*)/);
  if (json) return decodeJsonString(json[1].replace(/\\\\/g, "\\"));
  return null;
}

export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get("url") ?? "";
  const parsed = parseVideoUrl(raw);
  if (!parsed.ok || parsed.platform !== "instagram") {
    return Response.json({ error: "Pass ?url= with an Instagram Reel link" }, { status: 400 });
  }

  const embedUrl = `https://www.instagram.com/reel/${parsed.videoId}/embed/captioned/`;
  const t0 = Date.now();
  let res: Response;
  try {
    res = await fetch(embedUrl, {
      headers: { "user-agent": UA, "accept-language": "en-IN,en;q=0.9", accept: "text/html" },
      redirect: "follow",
      signal: AbortSignal.timeout(15_000),
    });
  } catch (err) {
    return Response.json({ shortcode: parsed.videoId, fetchError: (err as Error).message });
  }
  const html = await res.text();
  const fetchMs = Date.now() - t0;
  const loginWall = /accounts\/login/.test(res.url) || /"is_login_page"|loginForm/i.test(html);
  const caption = findCaption(html);
  const videoUrl = findVideoUrl(html);
  const author = html.match(/class="UsernameText"[^>]*>([^<]+)</)?.[1] ?? null;
  const thumb = html.match(/class="EmbeddedMediaImage"[^>]+src="([^"]+)"/)?.[1] ?? null;

  let video: Record<string, unknown> | null = null;
  if (videoUrl) {
    try {
      const v = await fetch(videoUrl, { method: "GET", headers: { "user-agent": UA, range: "bytes=0-1023" }, signal: AbortSignal.timeout(10_000) });
      video = {
        status: v.status,
        contentType: v.headers.get("content-type"),
        totalBytes: Number(v.headers.get("content-range")?.split("/")[1] ?? v.headers.get("content-length") ?? 0) || null,
        host: new URL(videoUrl).host,
      };
      await v.body?.cancel();
    } catch (err) {
      video = { error: (err as Error).message };
    }
  }

  return Response.json({
    shortcode: parsed.videoId,
    where: process.env.VERCEL_REGION ?? "local",
    embed: { status: res.status, finalUrl: res.url, bytes: html.length, fetchMs, loginWall },
    author,
    hasThumbnail: Boolean(thumb),
    caption: caption ? { chars: caption.length, preview: caption.slice(0, 280) } : null,
    videoUrlFound: Boolean(videoUrl),
    video,
  });
}
