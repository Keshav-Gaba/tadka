import { after } from "next/server";
import { runPipeline } from "@/lib/pipeline/run";
import type { PipelineEvent } from "@/lib/pipeline/errors";

/**
 * POST /api/recipes { url } -> NDJSON stream of PipelineEvents (stage, meta, then done or error).
 * The browser reads it line by line to drive ProcessingSteps.
 *
 * The stream is closed the moment the terminal event (done or error) is written, so a phone never
 * waits on our cost logging and cache bookkeeping; that work finishes afterwards inside after().
 */
export const maxDuration = 300;

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { url?: unknown; dish?: unknown } | null;
  const url = typeof body?.url === "string" ? body.url.slice(0, 500) : "";

  const dish = typeof body?.dish === "string" ? body.dish.slice(0, 80) : null;

  const encoder = new TextEncoder();
  let finish: () => void = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;
      const close = () => {
        if (closed) return;
        closed = true;
        clearInterval(ping);
        try {
          controller.close();
        } catch {
          /* already closed by the client going away */
        }
      };
      finish = close;
      const emit = (e: PipelineEvent) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
        } catch {
          closed = true; // client went away; the pipeline still finishes and caches
          clearInterval(ping);
          return;
        }
        if (e.type === "done" || e.type === "error") close();
      };
      // Keep-alive so proxies don't drop a quiet connection during the long model call.
      const ping = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode("\n"));
        } catch {
          closed = true;
          clearInterval(ping);
        }
      }, 10_000);
      const run = runPipeline(url, emit, dish).finally(close);
      after(() => run); // keep the function alive for bookkeeping after the stream has closed
    },
    cancel() {
      finish();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
