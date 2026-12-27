import { STORAGE_KEY, nextValue, resolve, sanitize, withChoice } from "./prefs.js";

const root = document.documentElement;
const panel = document.querySelector("[data-prefs]");
const themeColor = document.querySelector('meta[name="theme-color"]');
const moreContrast = matchMedia("(prefers-contrast: more)");
const lightSystem = matchMedia("(prefers-color-scheme: light)");
const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
const listeners = new Set();

const resolveNow = () => resolve(chosen, { prefersMoreContrast: moreContrast.matches });

let chosen = {};
let current = resolveNow();

const afterNextPaint = (task) => requestAnimationFrame(() => setTimeout(task));
const optionInput = (name, value) => panel?.querySelector(`input[name="${name}"][value="${value}"]`);

function readChosen() {
  try {
    return sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null"));
  } catch {
    return chosen;
  }
}

function store() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chosen));
  } catch {
    return;
  }
}

function syncThemeColor() {
  themeColor?.setAttribute("content", getComputedStyle(document.body).backgroundColor);
}

function show() {
  current = resolveNow();
  for (const [name, value] of Object.entries(current)) {
    root.dataset[name] = value;
    const input = optionInput(name, value);
    if (input) input.checked = true;
  }
  afterNextPaint(() => {
    syncThemeColor();
    for (const listener of listeners) listener();
  });
}

function reload() {
  chosen = readChosen();
  show();
}

function choose(name, value) {
  chosen = withChoice(chosen, name, value);
  show();
  store();
}

function describe(name) {
  const input = optionInput(name, current[name]);
  const legend = input?.closest("fieldset").querySelector("legend");
  return input ? `${legend.textContent}: ${input.closest("label").textContent.trim()}` : "";
}

export function cyclePreference(name) {
  choose(name, nextValue(current, name));
  return describe(name);
}

export const isMotionReduced = () => current.motion === "reduced" || lessMotion.matches;
export const onPreferencesChange = (listener) => listeners.add(listener);

export function startPreferences() {
  panel?.addEventListener("change", ({ target }) => choose(target.name, target.value));
  addEventListener("storage", ({ key }) => key === STORAGE_KEY && reload());
  addEventListener("pageshow", ({ persisted }) => persisted && reload());
  for (const query of [moreContrast, lightSystem, lessMotion]) query.addEventListener("change", show);
  reload();
}
