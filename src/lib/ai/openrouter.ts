import "server-only";

/**
 * The only place that talks to OpenRouter. Server-side only; the key never reaches the browser.
 * Chat Completions via fetch. Every response's `usage.cost` is the real billed cost in USD.
 */

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

export type ContentPart =
  | { type: "text"; text: string }
  | { type: "video_url"; video_url: { url: string } }
  | { type: "image_url"; image_url: { url: string } };

export interface ChatRequest {
  model: string;
  messages: Array<{ role: "system" | "user" | "assistant"; content: string | ContentPart[] }>;
  response_format?: unknown;
  provider?: { only?: string[]; order?: string[]; allow_fallbacks?: boolean };
  temperature?: number;
  max_tokens?: number;
  reasoning?: { effort?: "minimal" | "low" | "medium" | "high"; max_tokens?: number; enabled?: boolean; exclude?: boolean };
  stream?: boolean;
}

export interface ChatResult {
  text: string;
  model: string;
  provider: string | null;
  usage: { tokensIn: number; tokensOut: number; costUsd: number; raw: unknown };
  latencyMs: number;
  /** Streaming only: ms until the first content token (or null). */
  ttftMs?: number | null;
  reasoningTokens?: number;
  raw: unknown;
}

interface OpenRouterBody {
  id?: string;
  model: string;
  provider?: string;
  error?: { message?: string };
  choices?: Array<{ message?: { content?: string } }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number; cost?: number };
}

export class OpenRouterError extends Error {
  constructor(public status: number, message: string, public body?: unknown) {
    super(message);
  }
}

export async function chat(req: ChatRequest, opts: { timeoutMs?: number } = {}): Promise<ChatResult> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new OpenRouterError(500, "OPENROUTER_API_KEY is not set");
  const t0 = Date.now();
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "X-Title": "Tadka",
    },
    body: JSON.stringify(req),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 240_000),
  });
  const latencyMs = Date.now() - t0;
  const body = (await res.json().catch(() => null)) as OpenRouterBody | null;
  if (!res.ok || !body || body.error) {
    throw new OpenRouterError(res.status, body?.error?.message ?? `OpenRouter HTTP ${res.status}`, body?.error ?? body);
  }
  const usage = body.usage ?? {};
  return {
    text: body.choices?.[0]?.message?.content ?? "",
    model: body.model,
    provider: body.provider ?? null,
    usage: {
      tokensIn: usage.prompt_tokens ?? 0,
      tokensOut: usage.completion_tokens ?? 0,
      costUsd: usage.cost ?? 0,
      raw: usage,
    },
    latencyMs,
    raw: body,
  };
}

interface StreamChunk {
  id?: string;
  model?: string;
  provider?: string;
  error?: { message?: string; code?: number };
  choices?: Array<{ delta?: { content?: string }; finish_reason?: string | null }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number; cost?: number; completion_tokens_details?: { reasoning_tokens?: number } };
}

/**
 * Streaming variant: calls `onDelta(textSoFar)` as tokens arrive so the UI can show real
 * progress (which part of the JSON the model is writing). Usage and cost arrive in the
 * final SSE chunk; if cost is missing, it is looked up on the generation endpoint.
 */
export async function chatStream(
  req: ChatRequest,
  opts: { timeoutMs?: number; onDelta?: (textSoFar: string) => void; signal?: AbortSignal } = {},
): Promise<ChatResult> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new OpenRouterError(500, "OPENROUTER_API_KEY is not set");
  const t0 = Date.now();
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Title": "Tadka" },
    body: JSON.stringify({ ...req, stream: true }),
    signal: opts.signal ? AbortSignal.any([opts.signal, AbortSignal.timeout(opts.timeoutMs ?? 240_000)]) : AbortSignal.timeout(opts.timeoutMs ?? 240_000),
  });
  if (!res.ok || !res.body) {
    const body = (await res.json().catch(() => null)) as OpenRouterBody | null;
    throw new OpenRouterError(res.status, body?.error?.message ?? `OpenRouter HTTP ${res.status}`, body?.error ?? body);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let text = "";
  let last: StreamChunk = {};
  let usage: StreamChunk["usage"];
  let genId: string | undefined;
  let ttftMs: number | null = null;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let nl: number;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line.startsWith("data:")) continue; // SSE comments (": OPENROUTER PROCESSING") keep-alives
      const data = line.slice(5).trim();
      if (data === "[DONE]") continue;
      let chunk: StreamChunk;
      try {
        chunk = JSON.parse(data) as StreamChunk;
      } catch {
        continue;
      }
      if (chunk.error) throw new OpenRouterError(chunk.error.code ?? 502, chunk.error.message ?? "Stream error", chunk.error);
      genId ??= chunk.id;
      last = { ...last, model: chunk.model ?? last.model, provider: chunk.provider ?? last.provider };
      const delta = chunk.choices?.[0]?.delta?.content;
      if (delta) {
        ttftMs ??= Date.now() - t0;
        text += delta;
        opts.onDelta?.(text);
      }
      if (chunk.usage) usage = chunk.usage;
    }
  }
  const latencyMs = Date.now() - t0;
  let costUsd = usage?.cost;
  if (costUsd == null && genId) costUsd = await generationCost(genId, key);
  return {
    text,
    model: last.model ?? req.model,
    provider: last.provider ?? null,
    usage: {
      tokensIn: usage?.prompt_tokens ?? 0,
      tokensOut: usage?.completion_tokens ?? 0,
      costUsd: costUsd ?? 0,
      raw: usage ?? null,
    },
    latencyMs,
    ttftMs,
    reasoningTokens: usage?.completion_tokens_details?.reasoning_tokens ?? 0,
    raw: null,
  };
}

async function generationCost(id: string, key: string): Promise<number | undefined> {
  // The generation record can take a moment to appear.
  for (let i = 0; i < 3; i++) {
    const r = await fetch(`https://openrouter.ai/api/v1/generation?id=${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(5_000),
    }).catch(() => null);
    if (r?.ok) {
      const j = (await r.json().catch(() => null)) as { data?: { total_cost?: number } } | null;
      if (j?.data?.total_cost != null) return j.data.total_cost;
    }
    await new Promise((res) => setTimeout(res, 800));
  }
  return undefined;
}
