const TURNSTILE_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const SILENT_MS = 30_000;
const INTERACTIVE_MS = 120_000;
const WIDGET_THEMES = Object.freeze({ dark: "dark", light: "light", "light dark": "auto" });

let turnstileLoad = null;

function loadTurnstile() {
  turnstileLoad ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = TURNSTILE_URL;
    script.addEventListener("load", () => resolve(window.turnstile));
    script.addEventListener("error", () => {
      turnstileLoad = null;
      script.remove();
      reject(new Error("turnstile"));
    });
    document.head.append(script);
  });
  return turnstileLoad;
}

const loseAfter = (limit) => new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), limit));

const lookOf = (place) => ({ theme: WIDGET_THEMES[getComputedStyle(place).colorScheme] ?? "auto", language: document.documentElement.lang.toLowerCase() });

function challenge(turnstile, { place, siteKey, onInteraction, cancelled }) {
  let widget;
  let deadline;
  const answer = new Promise((resolve, reject) => {
    const refuse = () => reject(new Error("challenge"));
    const waitUpTo = (limit) => {
      clearTimeout(deadline);
      deadline = setTimeout(refuse, limit);
    };
    waitUpTo(SILENT_MS);
    widget = turnstile.render(place, {
      sitekey: siteKey,
      appearance: "interaction-only",
      ...lookOf(place),
      callback: resolve,
      "before-interactive-callback": () => {
        waitUpTo(INTERACTIVE_MS);
        onInteraction();
      },
      "error-callback": refuse,
      "timeout-callback": refuse,
      "unsupported-callback": refuse,
    });
  });
  return Promise.race([answer, cancelled]).finally(() => {
    clearTimeout(deadline);
    turnstile.remove(widget);
  });
}

export async function askForToken({ place, siteKey, onInteraction, signal }) {
  const cancelled = new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
  const turnstile = await Promise.race([loadTurnstile(), loseAfter(SILENT_MS), cancelled]);
  return challenge(turnstile, { place, siteKey, onInteraction, cancelled });
}

export async function showCaptcha({ place, siteKey }) {
  const turnstile = await Promise.race([loadTurnstile(), loseAfter(SILENT_MS)]);
  let isBroken = false;
  const fail = () => {
    isBroken = true;
  };
  const widget = turnstile.render(place, { sitekey: siteKey, appearance: "always", size: "flexible", ...lookOf(place), "error-callback": fail, "unsupported-callback": fail });
  return { isBroken: () => isBroken, token: () => turnstile.getResponse(widget), renew: () => turnstile.reset(widget) };
}
