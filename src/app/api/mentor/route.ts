import Anthropic from "@anthropic-ai/sdk";
import { MentorRequest } from "@/lib/mentor/schema";
import { buildSystemPrompt } from "@/lib/mentor/prompt";
import { rateLimit } from "@/lib/mentor/rate-limit";
import { AI_MENTOR_ENABLED } from "@/lib/features";

export const maxDuration = 120;

const MODEL = "claude-opus-5-5";

/** GET reports whether the mentor is configured, without revealing anything about the key. */
export function GET() {
  return Response.json({ configured: AI_MENTOR_ENABLED && Boolean(process.env.ANTHROPIC_API_KEY) });
}

export async function POST(req: Request) {
  if (!AI_MENTOR_ENABLED || !process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "not_configured", message: "The AI Mentor is coming soon and is not enabled on this deployment." }, { status: 503 });
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  const rl = rateLimit(`mentor:${ip}`, 20, 10 * 60_000);
  if (!rl.ok) {
    return Response.json({ error: "rate_limited", message: `Too many questions in a short time. Try again in ${rl.retryAfter} s.` }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "bad_request", message: "Invalid JSON." }, { status: 400 });
  }
  const parsed = MentorRequest.safeParse(body);
  if (!parsed.success) return Response.json({ error: "bad_request", message: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
  const { mode, context, messages } = parsed.data;

  const client = new Anthropic();
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: mode === "project" ? 8000 : 3000,
    system: buildSystemPrompt(mode, context),
    messages,
    output_config: { effort: mode === "project" ? "medium" : "low" },
    // If a safety classifier declines, the API retries on a suitable fallback model server-side.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  });

  const enc = new TextEncoder();
  const out = new ReadableStream<Uint8Array>({
    async start(controller) {
      stream.on("text", (t) => controller.enqueue(enc.encode(t)));
      try {
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") controller.enqueue(enc.encode("\n\n_The mentor can't help with that request. Try rephrasing it as an electronics learning question._"));
        else if (final.stop_reason === "max_tokens") controller.enqueue(enc.encode("\n\n_(Reply was cut short. Ask me to continue.)_"));
      } catch (err) {
        const msg = err instanceof Anthropic.APIError ? `The AI service returned an error (${err.status ?? "network"}).` : "The AI service could not be reached.";
        controller.enqueue(enc.encode(`\n\n_${msg} Please try again in a moment._`));
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(out, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}
