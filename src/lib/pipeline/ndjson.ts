import type { PipelineEvent } from "./errors";

/** Thrown when a line of the stream is not a valid event. The caller shows a designed error; never swallow it. */
export class StreamParseError extends Error {
  constructor(public readonly line: string, cause: unknown) {
    super(`bad stream line (${line.length} chars): ${(cause as Error).message}`);
    this.name = "StreamParseError";
  }
}

/**
 * Incremental NDJSON reader for /api/recipes. Feed it raw network chunks in any size, split anywhere,
 * including inside a multi-byte character (½ ₹ – Hindi). It decodes with { stream: true } and only
 * JSON.parses a line once its newline has arrived, so a partial event is never parsed.
 */
export function createEventParser(onEvent: (e: PipelineEvent) => void) {
  const decoder = new TextDecoder();
  let buf = "";

  const parseLine = (raw: string) => {
    const line = raw.trim();
    if (!line) return; // keep-alive pings are blank lines
    let e: unknown;
    try {
      e = JSON.parse(line);
    } catch (err) {
      throw new StreamParseError(line.slice(0, 200), err);
    }
    if (!e || typeof (e as { type?: unknown }).type !== "string") {
      throw new StreamParseError(line.slice(0, 200), new Error("missing type"));
    }
    onEvent(e as PipelineEvent);
  };

  return {
    push(chunk: Uint8Array) {
      buf += decoder.decode(chunk, { stream: true });
      let nl: number;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl);
        buf = buf.slice(nl + 1);
        parseLine(line);
      }
    },
    /** Call when the connection ends: handles a final event with no trailing newline. */
    end() {
      buf += decoder.decode();
      const rest = buf;
      buf = "";
      parseLine(rest);
    },
  };
}
