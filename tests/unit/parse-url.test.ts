import { describe, expect, it } from "vitest";
import { detectPlatform, parseVideoUrl } from "@/lib/sources/parse-url";

const ID = "dQw4w9WgXcQ";

describe("parseVideoUrl: YouTube", () => {
  it.each([
    [`https://www.youtube.com/watch?v=${ID}`],
    [`https://youtube.com/watch?v=${ID}&t=42s`],
    [`https://m.youtube.com/watch?v=${ID}&list=PL123&index=3`],
    [`https://www.youtube.com/watch?feature=share&v=${ID}`],
    [`https://youtu.be/${ID}`],
    [`https://youtu.be/${ID}?si=abcDEF&t=10`],
    [`https://www.youtube.com/shorts/${ID}`],
    [`https://youtube.com/shorts/${ID}?feature=share`],
    [`https://www.youtube.com/live/${ID}?si=x`],
    [`https://www.youtube.com/embed/${ID}?start=5`],
    [`https://music.youtube.com/watch?v=${ID}`],
    [`youtu.be/${ID}`],
    [`www.youtube.com/watch?v=${ID}`],
    [`  Try this one: https://youtu.be/${ID} so good  `],
  ])("%s", (input) => {
    const r = parseVideoUrl(input);
    expect(r).toEqual({
      ok: true,
      platform: "youtube",
      videoId: ID,
      canonicalUrl: `https://www.youtube.com/watch?v=${ID}`,
    });
  });

  it("rejects a channel or playlist with no video", () => {
    expect(parseVideoUrl("https://www.youtube.com/@HebbarsKitchen")).toMatchObject({ ok: false, reason: "no_video_id" });
    expect(parseVideoUrl("https://www.youtube.com/playlist?list=PL123")).toMatchObject({ ok: false, reason: "no_video_id" });
  });

  it("rejects malformed IDs", () => {
    expect(parseVideoUrl("https://youtu.be/short")).toMatchObject({ ok: false, reason: "no_video_id" });
    expect(parseVideoUrl("https://www.youtube.com/watch?v=")).toMatchObject({ ok: false, reason: "no_video_id" });
  });
});

describe("parseVideoUrl: Instagram", () => {
  const CODE = "C9xYz_AbC-1";
  it.each([
    [`https://www.instagram.com/reel/${CODE}/`],
    [`https://www.instagram.com/reel/${CODE}/?igsh=MWx0ZnB3`],
    [`https://instagram.com/reels/${CODE}`],
    [`https://www.instagram.com/p/${CODE}/?utm_source=ig_web_copy_link`],
    [`https://www.instagram.com/tv/${CODE}`],
    [`https://www.instagram.com/somechef/reel/${CODE}/`],
    [`https://instagr.am/reel/${CODE}`],
    [`https://instagr.am/p/${CODE}/`],
  ])("%s", (input) => {
    expect(parseVideoUrl(input)).toEqual({
      ok: true,
      platform: "instagram",
      videoId: CODE,
      canonicalUrl: `https://www.instagram.com/reel/${CODE}/`,
    });
  });

  it("rejects a profile link", () => {
    expect(parseVideoUrl("https://www.instagram.com/somechef/")).toMatchObject({ ok: false, reason: "no_video_id" });
  });
});

describe("parseVideoUrl: everything else", () => {
  it("empty", () => expect(parseVideoUrl("   ")).toEqual({ ok: false, reason: "empty" }));
  it("plain words", () => expect(parseVideoUrl("dal tadka")).toEqual({ ok: false, reason: "not_a_url" }));
  it("other site", () =>
    expect(parseVideoUrl("https://www.tiktok.com/@chef/video/123")).toEqual({ ok: false, reason: "unsupported_site" }));
  it("lookalike host is not YouTube", () =>
    expect(parseVideoUrl(`https://youtube.com.evil.example/watch?v=${ID}`)).toEqual({ ok: false, reason: "unsupported_site" }));
});

describe("detectPlatform", () => {
  it("hints while typing", () => {
    expect(detectPlatform("https://youtu")).toBe("youtube");
    expect(detectPlatform("instagram.com/re")).toBe("instagram");
    expect(detectPlatform("hello")).toBeNull();
  });
});
