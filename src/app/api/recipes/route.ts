import { runPipeline } from "@/lib/pipeline/run";
import type { PipelineEvent } from "@/lib/pipeline/errors";

/**
 * POST /api/recipes { url } -> NDJSON stream of PipelineEvents (stage, meta, then done or error).
 * The browser reads it line by line to drive ProcessingSteps.
 */
export const maxDuration = 300;

function clientIp(req: Request) {
  return (
    req.headers.get("x-real-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local"
  );
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { url?: unknown } | null;
  const url = typeof body?.url === "string" ? body.url.slice(0, 500) : "";
  const ip = clientIp(req);

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      const emit = (e: PipelineEvent) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
        } catch {
          closed = true; // client went away; the pipeline still finishes and caches
        }
      };
      // Keep-alive so proxies don't drop a quiet connection during the long model call.
      const ping = setInterval(() => {
        if (!closed) {
          try {
            controller.enqueue(encoder.encode("\n"));
          } catch {
            closed = true;
          }
        }
      }, 10_000);
      try {
        await runPipeline(url, ip, emit);
      } finally {
        clearInterval(ping);
        if (!closed) controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
