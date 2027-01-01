import { sealPass } from "../pass.js";
import { isDelivered } from "../refusal.js";
import { matchesIn } from "./affinity.js";
import { grantedLetter, logLetter } from "./letters.js";
import { ticketLink } from "./passes.js";
import { RETENTION } from "./retention.js";

const DAY = 24 * 60 * 60 * 1000;
const READING_LIFE = 7 * DAY;
const LOG_LIFE = READING_LIFE + RETENTION;
const READER_PAGE = Object.freeze({ pt: "/leitor/", en: "/en/reader/" });

export async function readerLink(id, language, until, env) {
  const pass = await sealPass({ kind: "reader", until, id }, env.PASS_SECRET);
  return `${env.ALLOWED_ORIGIN}${READER_PAGE[language]}#passe=${pass}`;
}

export async function grantReading({ id, request }, store, context) {
  const { env, now, services } = context;
  const until = now + READING_LIFE;
  if (!(await store.grant(id, request, { now, until }))) return null;
  const log = await ticketLink(context, "/access/log", { kind: "access-log", until: now + LOG_LIFE, id });
  const link = await readerLink(id, request.language, until, env);
  const notice = services.mail({ to: env.OWNER_EMAIL, replyTo: request.email, ...logLetter(request, matchesIn(request, env.access.answerKey), until, log) });
  await notice.catch(async (error) => {
    await store.reopen(id);
    throw error;
  });
  await isDelivered(services.mail({ to: request.email, ...grantedLetter(request, until, link) }));
  return { until, log };
}
