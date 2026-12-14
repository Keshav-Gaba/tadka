import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { PipelineEvent } from "@/lib/pipeline/errors";
import { createEventParser, StreamParseError } from "@/lib/pipeline/ndjson";

// Real stream captured from the live /api/recipes (stage, meta, pings, done), plus a meta line full of multi-byte text.
const real = readFileSync("fixtures/stream/recipes-ndjson-cheesecake.txt", "utf8");
const multibyte =
  JSON.stringify({ type: "meta", title: "½ कप दही – ¾ cup ₹50 पनीर टिक्का 🍰", author: "रसोई घर", thumbnailUrl: null, durationSec: 90 }) + "\n";
const stream = real.replace(/^(.*"type":"stage","stage":"find"}\n)/, `$1${multibyte}`);
const bytes = new TextEncoder().encode(stream);

function run(chunks: Uint8Array[]) {
  const out: PipelineEvent[] = [];
  const p = createEventParser((e) => out.push(e));
  for (const c of chunks) p.push(c);
  p.end();
  return out;
}

function randomChunks(seed: number, max = 200) {
  let s = seed;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const chunks: Uint8Array[] = [];
  for (let i = 0; i < bytes.length; ) {
    const n = 1 + Math.floor(rnd() * max);
    chunks.push(bytes.slice(i, i + n));
    i += n;
  }
  return chunks;
}

describe("NDJSON event parser", () => {
  const whole = run([bytes]);

  it("parses the whole stream, ending in done", () => {
    expect(whole.at(-1)).toEqual({ type: "done", id: "youtube:Mfig-pIyh-g", cached: false });
    expect(whole.some((e) => e.type === "meta" && e.title?.includes("पनीर"))).toBe(true);
  });

  it("parses identically in random 1-200 byte chunks, including splits inside multi-byte characters", () => {
    for (let seed = 1; seed <= 300; seed++) expect(run(randomChunks(seed))).toEqual(whole);
  });

  it("parses identically one byte at a time", () => {
    expect(run(Array.from(bytes, (_, i) => bytes.slice(i, i + 1)))).toEqual(whole);
  });

  it("handles a final event with no trailing newline", () => {
    const out: PipelineEvent[] = [];
    const p = createEventParser((e) => out.push(e));
    p.push(new TextEncoder().encode('{"type":"done","id":"youtube:x","cached":true}'));
    expect(out).toHaveLength(0);
    p.end();
    expect(out).toHaveLength(1);
  });

  it("throws a StreamParseError on a corrupt line instead of swallowing it", () => {
    const p = createEventParser(() => {});
    expect(() => p.push(new TextEncoder().encode('{"type":"done","id":\n'))).toThrow(StreamParseError);
  });
});
