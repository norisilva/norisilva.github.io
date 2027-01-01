import { Refusal, clearAddress, conversationService, receivedPass } from "./conversation-service.js";
import { languageName, linesOf, paintLines } from "./reader-paint.js";

const PASS_NAME = "passe";
const SESSION_KEY = "ns:leitor";
const WATERMARKS = 120;
const KEPT_FOLDERS = 3;
const WIDE = matchMedia("(min-width: 60rem)");

const page = document.querySelector("[data-reader]");
const language = document.documentElement.lang.slice(0, 2);
const call = conversationService(page.dataset.endpoint);

const all = (selector) => page.querySelectorAll(selector);
const one = (selector) => page.querySelector(selector);
const write = (selector, text) => all(selector).forEach((place) => place.replaceChildren(text));
const copyOf = (selector) => one(selector).content.firstElementChild.cloneNode(true);

const session = {
  read: () => JSON.parse(sessionStorage.getItem(SESSION_KEY)) ?? {},
  save: (changes) => sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ...session.read(), ...changes })),
  start: (pass) => sessionStorage.setItem(SESSION_KEY, JSON.stringify({ pass })),
};

const workspace = one('[data-screen="workspace"]');
const opened = new Set();
let files = [];
let current = -1;

const fileName = (path) => path.split("/").at(-1);

function folderOf(path) {
  const folders = path.split("/").slice(0, -1);
  const shown = folders.length > KEPT_FOLDERS + 1 ? [...folders.slice(0, KEPT_FOLDERS), "…", folders.at(-1)] : folders;
  return shown.map((folder) => `${folder}/`).join("");
}

function show(name) {
  for (const screen of all("[data-screen]")) screen.hidden = screen.dataset.screen !== name;
  one("[data-holder]").hidden = name !== "workspace";
  one(`[data-screen="${name}"] h2`).focus();
}

function view(name) {
  workspace.dataset.view = name;
}

function notify(text) {
  write("[data-status]", text);
}

function explain(error) {
  const reason = error instanceof Refusal ? error.message : "failed";
  if (reason === "ended" || reason === "pause") show(reason);
  else if (one("[data-screen]:not([hidden]) [data-status]")) notify(page.dataset.failed);
  else show("failed");
}

async function attempt(task) {
  if (page.dataset.busy === "true") return;
  page.dataset.busy = true;
  notify("");
  await task().catch(explain);
  page.dataset.busy = false;
}

const stateOf = (group) => {
  if (group.includes(files[current])) return "now";
  return group.every(({ path }) => opened.has(path)) ? "done" : "next";
};

function entryOf(file) {
  const entry = copyOf("[data-entry]");
  const button = entry.querySelector("button");
  button.textContent = fileName(file.path);
  button.dataset.index = files.indexOf(file);
  return entry;
}

function groupOf([title, members]) {
  const group = copyOf("[data-group]");
  group.querySelector("h3").textContent = title;
  group.querySelector("ul").append(...members.map(entryOf));
  return group;
}

const sections = () => [...new Set(files.map(({ section }) => section))].map((title) => [title, files.filter(({ section }) => section === title)]);

function drawRoute() {
  one("[data-groups]").replaceChildren(...sections().map(groupOf));
  write("[data-total]", String(files.length));
  markRoute();
}

function markRoute() {
  sections().forEach(([, members], index) => {
    all(".group")[index].dataset.state = stateOf(members);
  });
  for (const button of all("[data-index]")) button.setAttribute("aria-current", Number(button.dataset.index) === current);
}

function drawFile({ path, note }, text) {
  const lines = linesOf(text);
  write("[data-folder]", folderOf(path));
  write("[data-file]", fileName(path));
  write("[data-language]", languageName(path));
  write("[data-lines]", String(lines.length));
  write("[data-position]", `${current + 1} ${page.dataset.of} ${files.length}`);
  write("[data-note]", note);
  one("[data-text]").replaceChildren(...paintLines(lines, path));
  one("[data-code]").scrollTo(0, 0);
  one('[data-press="previous"]').disabled = current === 0;
  one('[data-press="next"]').disabled = current === files.length - 1;
}

async function openFile(index) {
  const file = files[index];
  const { pass } = session.read();
  const { text } = await call("reader/file", { pass, path: file.path, language });
  if (!WIDE.matches && workspace.dataset.view === "route") history.pushState({ isOverRoute: true }, "");
  current = index;
  opened.add(file.path);
  session.save({ path: file.path });
  drawFile(file, text);
  markRoute();
  view("file");
  one("[data-file]").focus();
}

async function enter() {
  const { pass, path } = session.read();
  ({ files } = await call("reader/route", { pass, language }));
  session.save({ isOpen: true });
  drawRoute();
  show("workspace");
  const resumed = files.findIndex((file) => file.path === path);
  if (resumed >= 0 || WIDE.matches) await openFile(Math.max(resumed, 0));
}

function introduce({ item, name, email, until }) {
  write("[data-item-name]", JSON.parse(page.dataset.names)[item]);
  write("[data-name]", name);
  write("[data-email]", email);
  write("[data-until]", new Intl.DateTimeFormat(document.documentElement.lang, { day: "numeric", month: "long", timeZone: "America/Sao_Paulo" }).format(until));
  one("[data-watermark]").replaceChildren(...Array.from({ length: WATERMARKS }, () => {
    const mark = document.createElement("span");
    mark.textContent = `${name} · ${email}`;
    return mark;
  }));
}

async function arrive() {
  const { pass, isOpen } = session.read();
  if (!pass) {
    show("ended");
    return;
  }
  introduce(await call("reader/pass", { pass }));
  if (isOpen) await enter();
  else show("entrance");
}

function backToRoute() {
  view("route");
  one("#roteiro-titulo").focus();
}

const presses = {
  enter: () => attempt(enter),
  open: ({ index }) => attempt(() => openFile(Number(index))),
  previous: () => attempt(() => openFile(current - 1)),
  next: () => attempt(() => openFile(current + 1)),
  retry: () => attempt(arrive),
  route: () => (history.state?.isOverRoute ? history.back() : backToRoute()),
  resume() {
    if (files.length === 0) {
      attempt(arrive);
      return;
    }
    show("workspace");
    backToRoute();
  },
};

function press({ target }) {
  const button = target.closest("[data-press]");
  if (button) presses[button.dataset.press](button.dataset);
}

function receive() {
  const pass = receivedPass(PASS_NAME);
  if (!pass) return;
  session.start(pass);
  clearAddress();
  attempt(arrive);
}

page.addEventListener("click", press);
addEventListener("popstate", backToRoute);
addEventListener("hashchange", receive);
for (const event of ["copy", "cut", "dragstart"]) one("[data-code]").addEventListener(event, (attempted) => attempted.preventDefault());

if (receivedPass(PASS_NAME)) receive();
else attempt(arrive);
