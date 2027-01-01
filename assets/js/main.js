import { drawBeam } from "./beam.js";
import { paintBursts } from "./burst.js";
import { followPointerOnCards } from "./card-glow.js";
import { keepPlaceOnLanguageSwitch, switchLanguage } from "./language-switch.js";
import { cyclePreference, startPreferences } from "./preferences.js";
import { prepareTalk, toggleTalk } from "./talk.js";
import { paintTerrain } from "./terrain.js";
import { announce } from "./toast.js";

async function openPalette() {
  const palette = await import("./palette.js");
  palette.openPalette(actions);
}

async function prepareConversation() {
  const card = document.querySelector("[data-conversation]");
  if (!card) return;
  const { startConversation } = await import("./conversation.js");
  startConversation(card);
}

async function lightSky() {
  const canvas = document.querySelector("canvas[data-sky]");
  if (!canvas) return;
  const { startSky } = await import("./sky.js");
  startSky(canvas);
}

const actions = {
  "open-palette": openPalette,
  "switch-language": switchLanguage,
  "toggle-talk": toggleTalk,
  "cycle-pref": (source) => announce(cyclePreference(source.dataset.pref)),
};

function runAction({ target }) {
  const source = target instanceof Element ? target.closest("[data-action]") : null;
  if (source && Object.hasOwn(actions, source.dataset.action)) actions[source.dataset.action](source);
}

function closeMenuOnChoice({ target }) {
  const menu = target instanceof Element && target.closest("a, button") ? target.closest("[data-menu]") : null;
  menu?.hidePopover();
}

function openPaletteOnShortcut(event) {
  const isShortcut = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "k";
  if (!isShortcut) return;
  event.preventDefault();
  openPalette();
}

function showAppleKeys() {
  if (!/Mac|iPhone|iPad/.test(navigator.userAgent)) return;
  for (const key of document.querySelectorAll("kbd[data-apple]")) key.textContent = key.dataset.apple;
}

function closeClosedTips(except = null) {
  for (const tip of document.querySelectorAll("[data-closed-tip].is-open")) {
    if (tip !== except) tip.classList.remove("is-open");
  }
}

function handleClosedTipClick({ target }) {
  const host = target instanceof Element ? target.closest("[data-closed-tip]") : null;
  if (!host) {
    closeClosedTips();
    return;
  }
  if (!target.closest("button")) return;
  const open = !host.classList.contains("is-open");
  closeClosedTips(open ? host : null);
  host.classList.toggle("is-open", open);
}

function closeClosedTipsOnEscape(event) {
  if (event.key !== "Escape") return;
  closeClosedTips();
  if (document.activeElement instanceof Element && document.activeElement.closest("[data-closed-tip]")) {
    document.activeElement.blur();
  }
}

document.addEventListener("click", runAction);
document.addEventListener("click", closeMenuOnChoice);
document.addEventListener("click", handleClosedTipClick);
document.addEventListener("keydown", openPaletteOnShortcut);
document.addEventListener("keydown", closeClosedTipsOnEscape);
document.documentElement.dataset.js = "on";
startPreferences();
showAppleKeys();
keepPlaceOnLanguageSwitch();
followPointerOnCards();
prepareTalk();
prepareConversation();
drawBeam();
paintBursts();
lightSky();
paintTerrain();
