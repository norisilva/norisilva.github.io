import { sealPass } from "../pass.js";
import { Refusal, isDelivered } from "../refusal.js";
import { demand, readLanguage } from "../request.js";
import { copyStore, partsOf } from "./copy-store.js";
import { copyLetter, copyNoticeLetter, nameOf } from "./letters.js";
import { answeredPage, copiedPage, offPage } from "./owner-pages.js";
import { readPass } from "./passes.js";
import { readClearPerson, readClearText } from "./written.js";
import { REPOSITORIES } from "../../../content/repositories.mjs";

const DOWNLOAD_LIFE = 7 * 24 * 60 * 60 * 1000;
const COPY_PAGE = Object.freeze({ pt: "/copia/", en: "/en/copy/" });
const AUTHOR = "Nori Silva";
const LICENSE = "Apache-2.0";

const encoder = new TextEncoder();

export const isCopy = ({ mode }) => mode === "use";

export async function readCopyRequest(body, { database, signingKey }) {
  const { item, mode } = body;
  demand(typeof item === "string" && Object.hasOwn(REPOSITORIES, item) && !REPOSITORIES[item].pt.install && body.agreed === true);
  const request = { language: readLanguage(body), mode, item, place: readClearText(body.place), change: readClearText(body.change), ...readClearPerson(body) };
  if (!signingKey || !(await copyStore(database).hasPackage(item))) throw new Refusal(503, "off");
  return request;
}

const recordOf = ({ number, item, version, name, company, issuedAt, hash }) => ({
  number,
  project: nameOf(item),
  author: AUTHOR,
  version,
  license: LICENSE,
  holder: { name, company },
  issuedAt: new Date(issuedAt).toISOString(),
  sha256: hash,
});

async function sign(record, signingKey) {
  const key = await crypto.subtle.importKey("jwk", signingKey, "Ed25519", false, ["sign"]);
  const signature = await crypto.subtle.sign("Ed25519", key, encoder.encode(JSON.stringify(record)));
  return btoa(String.fromCharCode(...new Uint8Array(signature)));
}

export async function issueCopy({ id, request }, { env, now, services }) {
  if (!env.access.signingKey) return offPage();
  const store = copyStore(env.access.database);
  const until = now + DOWNLOAD_LIFE;
  const copy = await store.register(id, request, { now, until });
  if (!copy || !(await store.close(id))) return answeredPage();
  const pass = await sealPass({ kind: "copy", until, id }, env.PASS_SECRET);
  const link = `${env.ALLOWED_ORIGIN}${COPY_PAGE[request.language]}#copia=${pass}`;
  await services.mail({ to: request.email, ...copyLetter(request, copy.number, until, link) }).catch(async (error) => {
    await store.reopen(id);
    throw error;
  });
  await isDelivered(services.mail({ to: env.OWNER_EMAIL, ...copyNoticeLetter(request, copy.number) }));
  return copiedPage(copy.number);
}

export const discardCopy = (id, database) => copyStore(database).discard(id);

async function findCopy(body, context) {
  const { id } = await readPass(body, "copy", context, "ended");
  const store = copyStore(context.env.access.database);
  const copy = await store.find(id, context.now);
  if (!copy) throw new Refusal(410, "ended");
  return { store, copy };
}

async function showCopy(body, context) {
  const { copy } = await findCopy(body, context);
  const { signingKey } = context.env.access;
  if (!signingKey) throw new Refusal(503, "off");
  const record = recordOf(copy);
  return { item: copy.item, record, signature: await sign(record, signingKey), key: signingKey.x, until: copy.until, parts: partsOf(copy) };
}

async function sendPart(body, context) {
  const { store, copy } = await findCopy(body, context);
  const { index } = body;
  if (!Number.isInteger(index) || index < 0 || index >= partsOf(copy)) throw new Refusal(404, "missing");
  return { bytes: await store.part(copy.hash, index) };
}

export const COPY_ROUTES = Object.freeze({ "/copy/pass": showCopy, "/copy/part": sendPart });
