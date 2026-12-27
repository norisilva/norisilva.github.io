import { Refusal } from "./request.js";

const TURNSTILE_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const RESEND_URL = "https://api.resend.com/emails";
const PATIENCE_MS = 25_000;

async function ask(send, url, init) {
  const response = await send(url, { method: "POST", signal: AbortSignal.timeout(PATIENCE_MS), ...init }).catch(() => null);
  const answer = response?.ok ? await response.json().catch(() => null) : null;
  if (!answer) throw new Refusal(502, "failed");
  return answer;
}

export const createServices = (send, env) => ({
  async isHuman(token) {
    const { success, hostname } = await ask(send, TURNSTILE_URL, { body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token }) });
    return success === true && hostname === new URL(env.ALLOWED_ORIGIN).hostname;
  },

  mail: ({ to, replyTo, once, ...letter }) =>
    ask(send, RESEND_URL, {
      headers: { Authorization: `Bearer ${env.RESEND_KEY}`, "Content-Type": "application/json", ...(once && { "Idempotency-Key": once }) },
      body: JSON.stringify({ from: env.SENDER, to: [to], reply_to: replyTo, ...letter }),
    }),

  async calendar(action, content) {
    const answer = await ask(send, env.CALENDAR_URL, { body: JSON.stringify({ key: env.CALENDAR_KEY, action, ...content }) });
    if (!answer.ok) throw new Refusal(502, "failed");
    if (answer.refused) throw new Refusal(answer.refused === "gone" ? 410 : 409, answer.refused);
    return answer;
  },
});
