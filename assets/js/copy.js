import { Refusal, clearAddress, conversationService, receivedPass } from "./conversation-service.js";
import { conversationSteps } from "./conversation-steps.js";
import { fromBase64, isAuthentic } from "./signature.js";
import { addFile } from "./zip.js";

const PASS_NAME = "copia";
const SESSION_KEY = "ns:copia";
const NUMBER_LENGTH = 4;

const card = document.querySelector("[data-copy]");
const call = conversationService(card.dataset.endpoint);
const steps = conversationSteps(card, { record: 2, ended: 0, failed: 0 });
const day = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: "long", timeZone: "America/Sao_Paulo" });

let copy = null;

const write = (name, text) => {
  card.querySelector(`[data-${name}]`).textContent = text;
};

const numberOf = ({ number }) => String(number).padStart(NUMBER_LENGTH, "0");

async function signatureText({ key, ...signed }) {
  const isValid = await isAuthentic(signed, key).catch(() => null);
  if (isValid === false) throw new Refusal("failed");
  return isValid ? card.dataset.valid : card.dataset.unchecked;
}

async function introduce({ record, until, ...rest }) {
  const signature = await signatureText({ record, signature: rest.signature, key: rest.key });
  const { registered, prefix } = card.dataset;
  const texts = {
    project: record.project,
    number: numberOf(record),
    holder: `${record.holder.name}, ${record.holder.company}`,
    version: record.version,
    issued: day.format(new Date(record.issuedAt)),
    signature,
    until: day.format(until),
  };
  for (const [name, text] of Object.entries(texts)) write(name, text);
  [record.project, `${prefix} ${numberOf(record)}`, registered].forEach((text, stage) => steps.answer(stage, text));
}

async function arrive() {
  const pass = sessionStorage.getItem(SESSION_KEY);
  if (!pass) throw new Refusal("ended");
  copy = await call("copy/pass", { pass });
  await introduce(copy);
  steps.show("record");
}

async function receiveParts() {
  const pass = sessionStorage.getItem(SESSION_KEY);
  const received = [];
  for (let index = 0; index < copy.parts; index += 1) {
    write("progress", `${card.dataset.preparing}: ${Math.round((index / copy.parts) * 100)}%`);
    received.push(fromBase64((await call("copy/part", { pass, index })).bytes));
  }
  return new Uint8Array(await new Blob(received).arrayBuffer());
}

async function isIntact(zip) {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", zip));
  return Array.from(hash, (byte) => byte.toString(16).padStart(2, "0")).join("") === copy.record.sha256;
}

function save(zip, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([zip], { type: "application/zip" }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

async function download() {
  const { item, record, signature, key } = copy;
  const { file, ready } = card.dataset;
  const zip = await receiveParts();
  if (!(await isIntact(zip))) throw new Refusal("failed");
  const proof = new TextEncoder().encode(`${JSON.stringify({ record, signature, key }, null, 2)}\n`);
  save(addFile(zip, `${item}/${file}`, proof), `${item}-${numberOf(record)}.zip`);
  write("progress", `${ready} ${file}.`);
}

function explain(error) {
  write("progress", "");
  if (error instanceof Refusal && error.message === "ended") steps.show("ended");
  else if (steps.stepOf("record").hidden) steps.show("failed");
  else steps.notify("failed");
}

async function attempt(task) {
  if (card.dataset.busy === "true") return;
  card.dataset.busy = true;
  steps.notify("");
  await task().catch(explain);
  card.dataset.busy = false;
}

function receive() {
  const pass = receivedPass(PASS_NAME);
  if (pass) {
    sessionStorage.setItem(SESSION_KEY, pass);
    clearAddress();
  }
  return Boolean(pass);
}

const presses = { download, retry: arrive };

card.addEventListener("click", ({ target }) => {
  const button = target.closest("[data-press]");
  if (button) attempt(presses[button.dataset.press]);
});
addEventListener("hashchange", () => {
  if (receive()) location.reload();
});

receive();
attempt(arrive);
