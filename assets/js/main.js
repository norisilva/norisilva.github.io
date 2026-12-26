import { drawBeam } from "./beam.js";
import { paintBursts } from "./burst.js";
import { followPointerOnCards } from "./card-glow.js";
import { keepPlaceOnLanguageSwitch, switchLanguage } from "./language-switch.js";
import { cyclePreference, startPreferences } from "./preferences.js";
import { prepareTalk, toggleTalk } from "./talk.js";
import { paintTerrain } from "./terrain.js";
import { announce } from "./toast.js";

const MAIL_SCHEME = "mailto:";

async function openPalette() {
  const palette = await import("./palette.js");
  palette.openPalette(actions);
}

async function copyEmail(source) {
  const { href } = document.querySelector(`a[href^="${MAIL_SCHEME}"]`);
  try {
    await navigator.clipboard.writeText(href.slice(MAIL_SCHEME.length));
    announce(source.dataset.toast);
  } catch {
    location.assign(href);
  }
}

async function showWhatsapp(source) {
  const { revealWhatsapp } = await import("./partnership.js");
  await revealWhatsapp(source);
}

const actions = {
  "open-palette": openPalette,
  "copy-email": copyEmail,
  "show-whatsapp": showWhatsapp,
  "switch-language": switchLanguage,
  "toggle-talk": toggleTalk,
  "cycle-pref": (source) => announce(cyclePreference(source.dataset.pref)),
};

function runAction({ target }) {
  const source = target instanceof Element ? target.closest("[data-action]") : null;
  if (source && Object.hasOwn(actions, source.dataset.action)) actions[source.dataset.action](source);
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

document.addEventListener("click", runAction);
document.addEventListener("keydown", openPaletteOnShortcut);
document.documentElement.dataset.js = "on";
startPreferences();
showAppleKeys();
keepPlaceOnLanguageSwitch();
followPointerOnCards();
prepareTalk();
drawBeam();
paintBursts();
paintTerrain();
