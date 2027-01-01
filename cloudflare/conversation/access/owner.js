import { openPass } from "../pass.js";
import { unlessRefused } from "../refusal.js";
import { matchesIn } from "./affinity.js";
import { discardCopy, isCopy, issueCopy } from "./copies.js";
import { declinedLetter } from "./letters.js";
import { accessQuestionPage, answeredPage, grantedPage, logPage, missingLogPage, offPage, refusedPage, undonePage } from "./owner-pages.js";
import { grantReading } from "./reading.js";
import { accessStore } from "./store.js";

async function acceptReading(ticket, store, context) {
  const granted = await grantReading(ticket, store, context);
  return granted ? grantedPage(granted) : answeredPage();
}

async function decline({ id, request }, store, { env, services }) {
  if (!(await store.decline(id))) return answeredPage();
  if (isCopy(request)) await discardCopy(id, env.access.database);
  await services.mail({ to: request.email, once: `declined/${id}`, ...declinedLetter(request) }).catch(async (error) => {
    await store.reopen(id);
    throw error;
  });
  return refusedPage();
}

const accept = (ticket, store, context) => (isCopy(ticket.request) ? issueCopy(ticket, context) : acceptReading(ticket, store, context));

const DECISIONS = new Map([["accept", accept], ["decline", decline]]);

async function answerDecision(ticket, choice, store, context) {
  if (!(await store.isPending(ticket.id))) return answeredPage();
  const decide = DECISIONS.get(choice);
  return decide ? decide(ticket, store, context) : accessQuestionPage(ticket.request, matchesIn(ticket.request, context.env.access.answerKey));
}

async function answerLog({ id }, choice, store, { now }) {
  if (choice === "end") await store.end(id, now);
  const record = await store.record(id);
  return record ? logPage(record, await store.openings(id), now) : missingLogPage();
}

export const OWNER_PAGES = Object.freeze({
  "/access/decision": { kind: "access-decision", answer: answerDecision, closed: answeredPage },
  "/access/log": { kind: "access-log", answer: answerLog, closed: missingLogPage },
});

async function readChoice(request) {
  if (request.method !== "POST") return null;
  const form = await request.formData().catch(() => null);
  return form?.get("choice");
}

export async function answerAccessOwner(request, context) {
  const { env, now, url } = context;
  const { kind, answer, closed } = OWNER_PAGES[url.pathname];
  if (!env.access) return offPage();
  const ticket = await openPass(url.searchParams.get("ticket"), { kind, secret: env.PASS_SECRET, now });
  if (!ticket) return closed();
  return answer(ticket, await readChoice(request), accessStore(env.access.database), context).catch((error) => unlessRefused(error, undonePage()));
}
