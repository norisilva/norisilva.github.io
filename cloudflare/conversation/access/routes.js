import { sealPass } from "../pass.js";
import { Refusal, spend } from "../refusal.js";
import { demand, mailboxOf, readLanguage } from "../request.js";
import { hasAffinity, readAnswers } from "./affinity.js";
import { COPY_ROUTES, isCopy, readCopyRequest } from "./copies.js";
import { accessConfirmationLetter, accessRequestLetter } from "./letters.js";
import { readPass, ticketLink } from "./passes.js";
import { grantReading, readerLink } from "./reading.js";
import { accessStore } from "./store.js";
import { readClearPerson, readClearText } from "./written.js";

const HOUR = 60 * 60 * 1000;
const CONFIRMATION_LIFE = 4 * HOUR;
const DECISION_LIFE = 14 * 24 * HOUR;
const REQUEST_PAGE = Object.freeze({ pt: "/acesso/", en: "/en/access/" });

const readRequestPass = (body, context) => readPass(body, "access-request", context, "expired");

async function checkAffinity(body, { env }) {
  const { answerKey } = env.access;
  return { fits: hasAffinity(readAnswers(body, answerKey), answerKey) };
}

function readReadingRequest(body, answerKey) {
  demand(["read", undefined].includes(body.mode));
  const choice = readAnswers(body, answerKey);
  demand(body.agreed === true);
  const request = { language: readLanguage(body), ...choice, reason: readClearText(body.reason), ...readClearPerson(body) };
  if (!hasAffinity(request, answerKey)) throw new Refusal(422, "unfit");
  return request;
}

const readAccessRequest = (body, access) => (isCopy(body) ? readCopyRequest(body, access) : readReadingRequest(body, access.answerKey));

async function sendConfirmation(body, { env, now, newId, services }) {
  const request = await readAccessRequest(body, env.access);
  if (!(await services.isHuman(String(body.token)))) throw new Refusal(403, "interaction");
  await spend(env.RECIPIENT_LIMITER, mailboxOf(request.email));
  const pass = await sealPass({ kind: "access-request", until: now + CONFIRMATION_LIFE, id: newId(), request }, env.PASS_SECRET);
  await services.mail({ to: request.email, ...accessConfirmationLetter(request, `${env.ALLOWED_ORIGIN}${REQUEST_PAGE[request.language]}#pedido=${pass}`) });
}

const showRequest = async (body, context) => (await readRequestPass(body, context)).request;

async function openReading({ id, request }, store, context) {
  if (await store.closedFor(mailboxOf(request.email))) throw new Refusal(403, "closed");
  await store.register(id, request.item);
  await grantReading({ id, request }, store, context);
  const grant = await store.activeGrant(id, context.now);
  if (!grant) throw new Refusal(410, "expired");
  return { reader: await readerLink(id, request.language, grant.until, context.env) };
}

async function askOwner({ id, request }, store, context) {
  const { env, now, services } = context;
  if (!(await store.register(id, request.item))) return;
  const link = await ticketLink(context, "/access/decision", { kind: "access-decision", until: now + DECISION_LIFE, id, request });
  await services.mail({ to: env.OWNER_EMAIL, replyTo: request.email, ...accessRequestLetter(request, link) }).catch(async (error) => {
    await store.forget(id);
    throw error;
  });
}

async function sendRequest(body, context) {
  const ticket = await readRequestPass(body, context);
  const answer = isCopy(ticket.request) ? askOwner : openReading;
  return answer(ticket, accessStore(context.env.access.database), context);
}

async function enterReader(body, context) {
  const { id } = await readPass(body, "reader", context, "ended");
  const store = accessStore(context.env.access.database);
  const grant = await store.activeGrant(id, context.now);
  if (!grant) throw new Refusal(410, "ended");
  return { store, grant };
}

async function showReader(body, context) {
  const { item, name, email, until } = (await enterReader(body, context)).grant;
  return { item, name, email, until };
}

async function showRoute(body, context) {
  const { store, grant } = await enterReader(body, context);
  const language = readLanguage(body);
  const files = await store.route(grant.item);
  return { files: files.map(({ path, section, note }) => ({ path, section: JSON.parse(section)[language], note: JSON.parse(note)[language] })) };
}

async function openFile(body, context) {
  const { store, grant } = await enterReader(body, context);
  const file = typeof body.path === "string" ? await store.file(grant.item, body.path) : null;
  if (!file) throw new Refusal(404, "missing");
  if (!(await store.recordOpening(grant.id, body.path, context.now))) throw new Refusal(429, "pause");
  return { text: file.text };
}

const PASS_ROUTES = Object.freeze({ "/reader/pass": showReader, "/reader/route": showRoute, "/reader/file": openFile, ...COPY_ROUTES });

const REQUEST_ROUTES = Object.freeze({ "/access/fit": checkAffinity, "/access/confirmation": sendConfirmation, "/access/pass": showRequest, "/access/request": sendRequest });

const whenConfigured = (route) => async (body, context) => {
  if (!context.env.access) throw new Refusal(503, "off");
  return route(body, context);
};

export const ACCESS_ROUTES = Object.freeze(Object.fromEntries(Object.entries({ ...REQUEST_ROUTES, ...PASS_ROUTES }).map(([path, route]) => [path, whenConfigured(route)])));

export const spendVisit = (path, env, address) =>
  Object.hasOwn(PASS_ROUTES, path) && env.access ? spend(env.access.limiter, address, "pause") : spend(env.LIMITER, address);
