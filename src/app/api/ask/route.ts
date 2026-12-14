import { z } from "zod";
import { chatStream, OpenRouterError, type ContentPart } from "@/lib/ai/openrouter";
import { MODELS } from "@/lib/ai/models";
import { ASK_MAX_WORDS, ASK_PHOTO_RULES, ASK_PROMPT_VERSION, ASK_SYSTEM, AskContext, askContextText } from "@/lib/ai/prompts/ask";
import { dayKey, spendCaps } from "@/lib/limits/caps";
import { kvGet, kvIncrFloat, listPush } from "@/lib/store";

/**
 * POST /api/ask { recipeId, stepN, message, context, mode?, image? } -> streamed plain text (at most 60 words).
 * `context` is the slimmed recipe from the client (D-23); the server never needs the store.
 * `image` is a client-resized JPEG data URL (max 1024 px). Photos are never stored or logged.
 */
export const maxDuration = 60;

const Body = z.object({
  recipeId: z.string().min(1).max(80),
  stepN: z.number().int().min(1).max(200),
  message: z.string().trim().max(400),
  context: AskContext,
  mode: z.string().max(20).nullish(),
  image: z.string().max(2_500_000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/).nullish(),
});

const safeJson = (t: string): unknown => {
  try {
    return JSON.parse(t);
  } catch {
    return null;
  }
};
const fail = (status: number, message: string) => Response.json({ error: { message } }, { status });

export async function POST(req: Request) {
  const raw = await req.text().catch(() => "");
  // Photos ride along as base64; the recipe context itself is capped by its Zod limits (about 30 KB).
  if (raw.length > 2_600_000) return fail(413, "That question was too large. Try without the photo.");
  const parsed = Body.safeParse(safeJson(raw));
  if (!parsed.success) return fail(400, "That question didn't come through. Try again.");
  const { recipeId, stepN, message, context, mode, image } = parsed.data;
  if (!message && !image) return fail(400, "Ask a question or add a photo.");

  if (context.current.n !== stepN) return fail(400, "That question didn't come through. Try again.");
  const ctxText = askContextText(context, mode ?? null);

  const caps = spendCaps();
  const [day, total] = await Promise.all([kvGet<number>(`spend:day:${dayKey()}`), kvGet<number>("spend:total")]);
  if ((day ?? 0) >= caps.dailyUsd || (total ?? 0) >= caps.totalUsd) {
    return fail(429, "We've hit today's limit for AI answers. The recipe and its fixes still work.");
  }

  const question = message || "Does this look right for this step?";
  const user: ContentPart[] = [{ type: "text", text: `${ctxText}\n\nCook's question: ${question}` }];
  if (image) user.push({ type: "image_url", image_url: { url: image } });
  const system = ASK_SYSTEM + (image ? ASK_PHOTO_RULES : "");

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = 0;
      let closed = false;
      const send = (s: string) => {
        if (closed || !s) return;
        try {
          controller.enqueue(encoder.encode(s));
        } catch {
          closed = true;
        }
      };
      const t0 = Date.now();
      try {
        const res = await chatStream(
          {
            model: MODELS.text,
            messages: [
              { role: "system", content: system },
              { role: "user", content: user },
            ],
            temperature: 0.3,
            max_tokens: 400,
          },
          {
            timeoutMs: 45_000,
            onDelta: (soFar) => {
              send(soFar.slice(sent));
              sent = soFar.length;
            },
          },
        );
        const costUsd = res.usage.costUsd;
        await Promise.all([
          kvIncrFloat("spend:total", costUsd),
          kvIncrFloat(`spend:day:${dayKey()}`, costUsd, { exSec: 3 * 86400 }),
        ]);
        const log = {
          kind: "ask",
          recipeId,
          stepN,
          photo: !!image,
          promptVersion: ASK_PROMPT_VERSION,
          model: res.model,
          tokensIn: res.usage.tokensIn,
          tokensOut: res.usage.tokensOut,
          costUsd,
          latencyMs: Date.now() - t0,
          words: res.text.trim().split(/\s+/).length,
          maxWords: ASK_MAX_WORDS,
        };
        await listPush("costlog", log);
        console.log("[cost]", JSON.stringify(log));
        if (!res.text.trim()) send("I couldn't come up with an answer. Try asking in different words.");
      } catch (e) {
        console.error("[ask] failed", (e as Error).message);
        const busy = e instanceof OpenRouterError && e.status === 429;
        send(
          sent
            ? ""
            : busy
              ? "The helper is busy right now. Try again in a moment."
              : "Something went wrong on our side. Try again, or check the fixes for this step.",
        );
        if (!sent) controller.enqueue(encoder.encode("")); // keep the stream valid
      } finally {
        if (!closed) controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
