import { clock } from "./clock.js";
import { onPreferencesChange } from "./preferences.js";
import { dressScene, reloadScene, shownScene } from "./scene.js";
import { announce } from "./toast.js";

const partsOf = (figure) => ({
  video: figure.querySelector("video"),
  source: figure.querySelector("source"),
  button: figure.querySelector("[data-failed]"),
  phrase: figure.querySelector("[data-phrase]"),
  line: figure.querySelector("[data-line]"),
  time: figure.querySelector("[data-time]"),
});

function showState(figure, state) {
  const { button } = partsOf(figure);
  figure.dataset.talk = state;
  button.setAttribute("aria-label", state === "playing" ? button.dataset.pause : button.dataset.play);
}

function showTime({ video, line, time }) {
  const now = clock(video.currentTime);
  time.textContent = now;
  line.value = video.currentTime;
  line.setAttribute("aria-valuetext", now);
  line.style.setProperty("--share", `${(video.currentTime / line.max) * 100}%`);
}

function rest(figure) {
  partsOf(figure).phrase.textContent = "";
  showState(figure, "idle");
}

function fail(figure) {
  rest(figure);
  announce(partsOf(figure).button.dataset.failed);
}

async function follow(playback, figure) {
  try {
    await playback;
  } catch (error) {
    if (error.name !== "AbortError") fail(figure);
  }
}

export function toggleTalk(source) {
  const figure = source.closest("[data-talk]");
  const { video } = partsOf(figure);
  if (figure.dataset.talk === "playing") {
    video.pause();
    return;
  }
  if (figure.dataset.talk === "idle") reloadScene(video);
  follow(video.play(), figure);
}

export function prepareTalk() {
  const figure = document.querySelector("[data-talk]");
  if (!figure) return;
  const parts = partsOf(figure);
  const { video, source, button, phrase, line } = parts;
  const [captions] = video.textTracks;

  video.controls = false;
  captions.mode = "hidden";
  captions.addEventListener("cuechange", () => {
    phrase.textContent = captions.activeCues[0]?.text ?? "";
  });
  video.addEventListener("play", () => showState(figure, "playing"));
  video.addEventListener("pause", () => showState(figure, "paused"));
  video.addEventListener("timeupdate", () => showTime(parts));
  video.addEventListener("ended", () => {
    if (figure.contains(document.activeElement)) button.focus({ preventScroll: true });
    rest(figure);
    video.load();
  });
  for (const origin of [source, video]) origin.addEventListener("error", () => fail(figure));
  line.addEventListener("input", () => {
    video.currentTime = line.value;
  });
  onPreferencesChange(() => follow(dressScene(figure, shownScene(figure)), figure));
}
