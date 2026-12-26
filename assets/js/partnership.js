const TURNSTILE_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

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

async function askForToken(place, siteKey) {
  const turnstile = await loadTurnstile();
  let widget;
  try {
    return await new Promise((resolve, reject) => {
      widget = turnstile.render(place, {
        sitekey: siteKey,
        theme: WIDGET_THEMES[getComputedStyle(place).colorScheme] ?? "auto",
        language: document.documentElement.lang.toLowerCase(),
        callback: resolve,
        "error-callback": () => reject(new Error("challenge")),
      });
    });
  } finally {
    turnstile.remove(widget);
  }
}

async function requestConversation(endpoint, token) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  if (!response.ok) throw new Error(`status ${response.status}`);
  const { url } = await response.json();
  return url;
}

export async function revealWhatsapp(button) {
  const card = button.closest("[data-whatsapp]");
  const place = card.querySelector("[data-challenge]");
  const status = card.querySelector("[data-status]");
  const link = card.querySelector("[data-conversation]");
  button.disabled = true;
  status.textContent = status.dataset.checking;
  try {
    const token = await askForToken(place, card.dataset.siteKey);
    link.href = await requestConversation(card.dataset.endpoint, token);
    link.hidden = false;
    button.hidden = true;
    status.textContent = "";
    link.focus();
  } catch {
    status.textContent = status.dataset.failed;
    button.disabled = false;
    button.focus();
  }
}
