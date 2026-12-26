const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

const PHONE_DIGITS = /^\d{10,15}$/;

const isConfigured = ({ TURNSTILE_SECRET, WHATSAPP_NUMBER }) => Boolean(TURNSTILE_SECRET) && PHONE_DIGITS.test(WHATSAPP_NUMBER);

const corsHeaders = (origin) => ({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
  Vary: "Origin",
});

async function readToken(request) {
  const body = await request.json().catch(() => null);
  return typeof body?.token === "string" ? body.token : "";
}

async function isHuman(token, env, verify) {
  const response = await verify(VERIFY_URL, {
    method: "POST",
    body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token }),
  });
  const { success, hostname } = await response.json();
  return success === true && hostname === new URL(env.ALLOWED_ORIGIN).hostname;
}

export function createHandler(verify) {
  return async (request, env) => {
    const headers = corsHeaders(env.ALLOWED_ORIGIN);
    const reply = (status) => new Response(null, { status, headers });

    if (request.headers.get("Origin") !== env.ALLOWED_ORIGIN) return reply(403);
    if (request.method === "OPTIONS") return reply(204);
    if (request.method !== "POST") return reply(405);
    if (!isConfigured(env)) return reply(500);

    const token = await readToken(request);
    if (!token) return reply(400);

    try {
      if (!(await isHuman(token, env, verify))) return reply(403);
    } catch {
      return reply(502);
    }
    return Response.json({ url: `https://wa.me/${env.WHATSAPP_NUMBER}` }, { headers });
  };
}

export default { fetch: createHandler((url, init) => fetch(url, init)) };
