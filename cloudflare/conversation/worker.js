import { OWNER_PAGES, answerAccessOwner } from "./access/owner.js";
import { eraseExpired } from "./access/retention.js";
import { ACCESS_ROUTES, spendVisit } from "./access/routes.js";
import { acceptedPage, closedPage, declinedPage, failedPage, questionPage, unannouncedPage } from "./decision-page.js";
import { INVITE_PAGE, answerInvite } from "./invite/owner.js";
import { bookingEntry, bookingLetter, confirmationLetter, declineLetter, greeting, invitation, messageLetter } from "./letters.js";
import { openPass, sealPass } from "./pass.js";
import { Refusal, isDelivered, spend, unlessRefused } from "./refusal.js";
import { mailboxOf, readRequest } from "./request.js";
import { endOf, horizon, isOffered, openings } from "./schedule.js";
import { createServices } from "./services.js";
import { readSettings } from "./settings.js";

const CONFIRMATION_LIFE = 4 * 60 * 60 * 1000;
const HOME = Object.freeze({ pt: "/", en: "/en/" });

const onceFor = (purpose, pass) => `${purpose}/${pass.slice(0, 32)}`;

async function readPass({ pass }, { env, now }) {
  const content = await openPass(pass, { kind: "conversation", secret: env.PASS_SECRET, now });
  if (!content) throw new Refusal(410, "expired");
  return content.request;
}

async function sendConfirmation(body, { env, now, services }) {
  const request = readRequest(body);
  if (!(await services.isHuman(String(body.token)))) throw new Refusal(403, "failed");
  await spend(env.RECIPIENT_LIMITER, mailboxOf(request.email));
  const pass = await sealPass({ kind: "conversation", until: now + CONFIRMATION_LIFE, request }, env.PASS_SECRET);
  const link = `${env.ALLOWED_ORIGIN}${HOME[request.language]}#conversa=${pass}`;
  await services.mail({ to: request.email, ...confirmationLetter(request.language, link) });
}

async function listOpenings(body, context) {
  await readPass(body, context);
  const { busy } = await context.services.calendar("busy", horizon(context.now));
  return { starts: openings(context.now, busy) };
}

async function openWhatsapp(body, context) {
  const request = await readPass(body, context);
  return { url: `https://wa.me/${context.env.WHATSAPP_NUMBER}?text=${encodeURIComponent(greeting(request))}` };
}

async function sendMessage(body, context) {
  const request = await readPass(body, context);
  await context.services.mail({ to: context.env.OWNER_EMAIL, replyTo: request.email, once: onceFor("message", body.pass), ...messageLetter(request) });
}

async function decisionLink({ env, url }, decision) {
  const ticket = await sealPass({ kind: "decision", until: Date.parse(decision.start), ...decision }, env.PASS_SECRET);
  return `${url.origin}/decision?ticket=${ticket}`;
}

async function requestBooking(body, context) {
  const { env, services } = context;
  const request = await readPass(body, context);
  const { start } = body;
  if (!isOffered(start, context.now)) throw new Refusal(409, "taken");
  const id = context.newId().replaceAll("-", "");
  const link = await decisionLink(context, { id, start, request });
  await services.calendar("hold", { id, start, end: endOf(start), email: mailboxOf(request.email), ...bookingEntry(request, link) });
  await isDelivered(services.mail({ to: env.OWNER_EMAIL, replyTo: request.email, ...bookingLetter(request, start, link) }));
}

const DECIDE = new Map([
  ["accept", async ({ id, request }, services) => {
    await services.calendar("accept", { id, email: request.email, ...invitation(request) });
    return acceptedPage();
  }],
  ["decline", async ({ id, start, request }, services) => {
    await services.calendar("release", { id });
    const isAnnounced = await isDelivered(services.mail({ to: request.email, ...declineLetter({ language: request.language, start }) }));
    return isAnnounced ? declinedPage() : unannouncedPage(request);
  }],
]);

async function answerOwner(request, { env, now, services, url }) {
  const decision = await openPass(url.searchParams.get("ticket"), { kind: "decision", secret: env.PASS_SECRET, now });
  if (!decision) return closedPage();
  if (request.method !== "POST") return questionPage(decision);
  const form = await request.formData().catch(() => null);
  const decide = DECIDE.get(form?.get("choice"));
  if (!decide) return closedPage();
  return decide(decision, services).catch((error) => unlessRefused(error, error.reason === "gone" ? closedPage() : failedPage()));
}

const ROUTES = Object.freeze({
  "/confirmation": sendConfirmation,
  "/pass": readPass,
  "/openings": listOpenings,
  "/whatsapp": openWhatsapp,
  "/message": sendMessage,
  "/booking": requestBooking,
  ...ACCESS_ROUTES,
});

const corsHeaders = (origin) => ({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
  Vary: "Origin",
});

async function runRoute(route, request, context) {
  await spendVisit(context.url.pathname, context.env, request.headers.get("CF-Connecting-IP") ?? "unknown");
  const body = await request.json().catch(() => null);
  if (body === null || typeof body !== "object") throw new Refusal(400, "invalid");
  return route(body, context);
}

async function answerSite(request, context) {
  const { env, url } = context;
  const headers = corsHeaders(env.ALLOWED_ORIGIN);
  const reply = (status) => new Response(null, { status, headers });

  if (request.headers.get("Origin") !== env.ALLOWED_ORIGIN) return reply(403);
  if (request.method === "OPTIONS") return reply(204);
  if (request.method !== "POST") return reply(405);
  if (!Object.hasOwn(ROUTES, url.pathname)) return reply(404);
  try {
    const answer = await runRoute(ROUTES[url.pathname], request, context);
    return answer ? Response.json(answer, { headers }) : reply(204);
  } catch (error) {
    return unlessRefused(error, Response.json({ reason: error.reason }, { status: error.status, headers }));
  }
}

export const createService = ({ send, clock, newId }) => async (request, bindings) => {
  const env = await readSettings(bindings);
  if (!env) return new Response(null, { status: 500 });
  const url = new URL(request.url);
  const context = { env, url, newId, now: clock(), services: createServices(send, env) };
  if (url.pathname === "/decision") return answerOwner(request, context);
  if (url.pathname === INVITE_PAGE) return answerInvite(request, context);
  return Object.hasOwn(OWNER_PAGES, url.pathname) ? answerAccessOwner(request, context) : answerSite(request, context);
};

const service = createService({ send: (url, init) => fetch(url, init), clock: Date.now, newId: () => crypto.randomUUID() });

export default {
  fetch(request, env, context) {
    const answer = service(request, env);
    context.waitUntil(answer);
    return answer;
  },

  scheduled: (event, env) => eraseExpired(env.ACCESS_DB, Date.now()),
};
