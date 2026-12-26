import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { read } from "./helpers.mjs";

mock.timers.enable({ apis: ["setTimeout"] });

class Part extends EventTarget {
  constructor(fields = {}) {
    super();
    Object.assign(this, { dataset: {}, style: { setProperty() {} } }, fields);
  }

  getAttribute(name) {
    return this[name];
  }

  setAttribute(name, value) {
    this[name] = value;
  }

  closest() {
    return this.figure;
  }
}

class Video extends Part {
  paused = true;
  currentTime = 0;
  loads = [];
  textTracks = [new Part({ activeCues: [] })];

  load() {
    this.loads.push(this.source.src);
    this.currentTime = 0;
    this.paused = true;
  }

  async play() {
    this.paused = false;
    this.dispatchEvent(new Event("play"));
  }

  pause() {
    this.paused = true;
    this.dispatchEvent(new Event("pause"));
  }
}

const toast = new Part();
let shown;
let scene = "dark";

globalThis.matchMedia = () => new Part({ matches: false });
globalThis.document = {
  documentElement: new Part(),
  querySelector: (selector) => ({ "[data-toast-region]": toast, "[data-talk]": shown })[selector] ?? null,
};

globalThis.getComputedStyle = () => ({ getPropertyValue: (name) => (name === "--scene" ? ` ${scene}` : "") });
globalThis.requestAnimationFrame = (task) => task();
globalThis.addEventListener = () => {};

const { startPreferences } = await import("../assets/js/preferences.js");
const { prepareTalk, toggleTalk } = await import("../assets/js/talk.js");
const { dressScene } = await import("../assets/js/scene.js");

function openTalk({ focusInside = false } = {}) {
  const focused = [];
  const source = new Part({ src: "video-escuro", dataset: { dark: "video-escuro", light: "video-claro" } });
  const video = new Video({ source });
  const button = new Part({ dataset: { play: "Tocar", pause: "Pausar", failed: "Não tocou" }, focus: (options) => focused.push(options) });
  const phrase = new Part({ textContent: "" });
  const line = new Part({ max: 45, value: 0 });
  const parts = { video, source, "[data-failed]": button, "[data-phrase]": phrase, "[data-line]": line, "[data-time]": new Part() };
  const figure = new Part({ dataset: { talk: "idle" }, querySelector: (selector) => parts[selector], contains: () => focusInside });
  button.figure = figure;
  shown = figure;
  toast.textContent = "";
  prepareTalk();
  return { figure, video, source, button, phrase, focused, state: () => [figure.dataset.talk, button["aria-label"]] };
}

test("o vídeo só é pedido no clique, já no tema escolhido", () => {
  const { figure, video, button, state } = openTalk();
  dressScene(figure, "light");
  assert.deepEqual(video.loads, []);
  toggleTalk(button);
  assert.deepEqual([video.loads, state()], [["video-claro"], ["playing", "Pausar"]]);
});

test("o mesmo botão pausa e continua sem pedir o vídeo de novo", () => {
  const { video, button, state } = openTalk();
  toggleTalk(button);
  video.currentTime = 8;
  toggleTalk(button);
  assert.deepEqual(state(), ["paused", "Tocar"]);
  toggleTalk(button);
  assert.deepEqual([state(), video.currentTime, video.loads.length], [["playing", "Pausar"], 8, 1]);
});

for (const [name, clicks, paused] of [["tocando", 1, false], ["pausado", 2, true]]) {
  test(`trocar de tema com o vídeo ${name} mantém o ponto`, () => {
    const { figure, video, button } = openTalk();
    for (let click = 0; click < clicks; click += 1) toggleTalk(button);
    video.currentTime = 12;
    dressScene(figure, "light");
    assert.deepEqual([video.loads.at(-1), video.currentTime, video.paused], ["video-claro", 12, paused]);
  });
}

test("a escolha de tema da página chega ao vídeo", () => {
  const { source } = openTalk();
  scene = "light";
  startPreferences();
  mock.timers.tick(1);
  assert.equal(source.src, "video-claro");
  scene = "dark";
});

test("o mesmo tema não recarrega o vídeo", () => {
  const { figure, video, button } = openTalk();
  toggleTalk(button);
  dressScene(figure, "dark");
  assert.equal(video.loads.length, 1);
});

test("quando o vídeo não chega, a página avisa e deixa tentar de novo", () => {
  const { video, source, button, state } = openTalk();
  toggleTalk(button);
  source.dispatchEvent(new Event("error"));
  assert.deepEqual([state(), toast.textContent], [["idle", "Tocar"], "Não tocou"]);
  toggleTalk(button);
  assert.deepEqual([state(), video.loads.length], [["playing", "Pausar"], 2]);
});

test("quando a rede cai no meio, tentar de novo continua do mesmo ponto", () => {
  const { video, button, phrase, state } = openTalk();
  toggleTalk(button);
  Object.assign(video, { currentTime: 20 });
  phrase.textContent = "Frase no meio";
  video.dispatchEvent(new Event("error"));
  assert.deepEqual([state(), phrase.textContent, toast.textContent], [["idle", "Tocar"], "", "Não tocou"]);
  toggleTalk(button);
  assert.deepEqual([state(), video.currentTime], [["playing", "Pausar"], 20]);
});

test("no fim, a cena volta ao começo", () => {
  const { video, button, phrase, state } = openTalk();
  toggleTalk(button);
  Object.assign(video, { currentTime: 44 });
  phrase.textContent = "Última frase";
  video.dispatchEvent(new Event("ended"));
  assert.deepEqual([state(), phrase.textContent, video.currentTime], [["idle", "Tocar"], "", 0]);
});

test("no fim, quem estava nos controles volta ao botão sem a página rolar", () => {
  const { video, button, focused } = openTalk({ focusInside: true });
  toggleTalk(button);
  video.dispatchEvent(new Event("ended"));
  assert.deepEqual(focused, [{ preventScroll: true }]);
});

test("no fim, quem está em outro lugar da página não perde o foco", () => {
  const { video, button, focused } = openTalk();
  toggleTalk(button);
  video.dispatchEvent(new Event("ended"));
  assert.deepEqual(focused, []);
});

test("o desenho por cima da cena não recebe o clique do botão", () => {
  const [, rule] = read("assets/css/people.css").match(/\.reach \{([^}]*z-index[^}]*)\}/);
  assert.match(rule, /pointer-events: none/);
});
