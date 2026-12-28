// AP Study Desk model proxy (Cloudflare Worker).
//
// The four AP Study Desk sites are static pages, so they cannot hold an API key. This
// Worker holds one Google AI Studio key as a secret and forwards chat requests to
// Gemini's OpenAI-compatible endpoint, so visitors can chat with nothing to set up.
//
// It protects the key three ways: it only answers the four sites' origins, it always
// uses its own model (never one the browser asks for) and caps the reply length, and it
// limits how many requests one visitor can send per minute.
//
// Secret:  GEMINI_API_KEY   (set with: npx wrangler secret put GEMINI_API_KEY)

const ALLOWED_ORIGINS = new Set([
  "https://ap-study-desk-planner.vercel.app",
  "https://ap-study-desk-math.vercel.app",
  "https://ap-study-desk-physics.vercel.app",
  "https://ap-study-desk-chemistry.vercel.app",
]);

const UPSTREAM = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const PRIMARY_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.1-flash-lite";
const MAX_OUTPUT_TOKENS = 2048;
const MAX_BODY_BYTES = 200_000;
const LIMIT_PER_MINUTE = 20;

// Best-effort limiter: it lives in one Worker instance's memory, so it slows a single
// visitor down but is not a hard guarantee. The key's own quota is the hard limit.
const hits = new Map();

function tooMany(ip, now = Date.now()) {
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT_PER_MINUTE;
}

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function reply(status, message, origin) {
  const headers = { "Content-Type": "application/json" };
  if (origin) Object.assign(headers, corsHeaders(origin));
  return new Response(JSON.stringify({ error: { message, type: "proxy_error" } }), { status, headers });
}

async function callGemini(body, model, key) {
  return fetch(UPSTREAM, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ ...body, model }),
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = ALLOWED_ORIGINS.has(origin);

    if (request.method === "OPTIONS") {
      return allowed ? new Response(null, { status: 204, headers: corsHeaders(origin) }) : new Response(null, { status: 403 });
    }
    if (!allowed) return reply(403, "This proxy only serves the AP Study Desk sites.", "");
    const path = new URL(request.url).pathname.replace(/\/+$/, "");
    if (request.method !== "POST" || !path.endsWith("/chat/completions")) {
      return reply(404, "Use POST /v1/chat/completions.", origin);
    }
    if (!env.GEMINI_API_KEY) return reply(500, "The proxy has no key configured.", origin);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (tooMany(ip)) return reply(429, "Too many requests. Wait a minute and try again.", origin);

    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return reply(413, "Request too large.", origin);
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      return reply(400, "The request body is not JSON.", origin);
    }
    if (!Array.isArray(body.messages)) return reply(400, "The request has no messages.", origin);

    // Keep only the fields the chat needs. The model and the length are ours, not the browser's.
    const forward = {
      messages: body.messages,
      stream: body.stream === true,
      max_tokens: Math.min(Number(body.max_tokens) || MAX_OUTPUT_TOKENS, MAX_OUTPUT_TOKENS),
    };
    for (const field of ["tools", "tool_choice", "temperature"]) {
      if (body[field] !== undefined) forward[field] = body[field];
    }

    let upstream = await callGemini(forward, PRIMARY_MODEL, env.GEMINI_API_KEY);
    if (upstream.status === 429 || upstream.status === 503) {
      upstream = await callGemini(forward, FALLBACK_MODEL, env.GEMINI_API_KEY);
    }

    const headers = new Headers(corsHeaders(origin));
    headers.set("Content-Type", upstream.headers.get("Content-Type") || "application/json");
    return new Response(upstream.body, { status: upstream.status, headers });
  },
};
