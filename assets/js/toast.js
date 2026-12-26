const VISIBLE_MS = 2400;

const region = document.querySelector("[data-toast-region]");
let timer = 0;

export function announce(message) {
  if (!region || !message) return;
  region.textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => {
    region.textContent = "";
  }, VISIBLE_MS);
}
