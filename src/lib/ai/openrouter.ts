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
}

export interface ChatResult {
  text: string;
  model: string;
  provider: string | null;
  usage: { tokensIn: number; tokensOut: number; costUsd: number; raw: unknown };
  latencyMs: number;
  raw: unknown;
}

interface OpenRouterBody {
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
