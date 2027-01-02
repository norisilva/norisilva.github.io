import { isDelivered, spend, unlessRefused } from "../refusal.js";
import { digestOf } from "./digest.js";
import { inviteLetter } from "./letter.js";
import { absentPage, codePage, formPage, sentPage } from "./pages.js";
import { Mistake, blankForm, readForm, readInvite } from "./request.js";
import { isCode, isInSession, sessionCookie } from "./session.js";

export const INVITE_PAGE = "/invite";

const SHORTEST_CODE = 20;

async function enter(code, request, context) {
  const { env } = context;
  const address = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const isAllowed = await spend(env.LIMITER, `invite/${address}`).then(() => true).catch((error) => unlessRefused(error, false));
  if (!isAllowed) return codePage(429, "Muitas tentativas. Espere um minuto.");
  if (!(await isCode(code.trim(), env))) return codePage(403, "Código errado.");
  return new Response(null, { status: 303, headers: { Location: INVITE_PAGE, "Set-Cookie": await sessionCookie(context), "Cache-Control": "no-store" } });
}

async function deliver(invite, { env, services }) {
  const { guests, ...event } = invite;
  const content = inviteLetter({ ...invite, uid: await digestOf(event) }, env.OWNER_EMAIL);
  const version = await digestOf(invite);
  const missed = [];
  for (const to of new Set([...guests, env.OWNER_EMAIL])) {
    const isSent = await isDelivered(services.mail({ to, replyTo: env.OWNER_EMAIL, once: `invite/${version}/${to}`, ...content }));
    if (!isSent) missed.push(to);
  }
  return missed;
}

async function sendInvite(form, context) {
  try {
    const invite = readInvite(form, { now: context.now, number: context.env.WHATSAPP_NUMBER });
    const missed = await deliver(invite, context);
    if (missed.length === 0) return sentPage(invite);
    return formPage(form, 502, `Não saiu para: ${missed.join(", ")}. Envie de novo sem mudar nada. Quem já recebeu não recebe outra vez.`);
  } catch (error) {
    if (!(error instanceof Mistake)) throw error;
    return formPage(form, 422, error.message);
  }
}

export async function answerInvite(request, context) {
  const { env, now, newId } = context;
  if (!env.INVITE_CODE || env.INVITE_CODE.length < SHORTEST_CODE) return absentPage();
  const isOpen = await isInSession(request, context);
  if (request.method !== "POST") return isOpen ? formPage(blankForm(newId(), now)) : codePage();
  if (request.headers.get("Sec-Fetch-Site") !== "same-origin") return codePage(403, "Abra esta página direto pelo endereço dela.");
  const form = await request.formData().catch(() => new FormData());
  if (form.has("code")) return enter(String(form.get("code")), request, context);
  return isOpen ? sendInvite(readForm(form), context) : codePage(401, "A sessão acabou. Entre de novo.");
}
