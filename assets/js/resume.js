import { phoneFrom } from "./phone.js";

const root = document.documentElement;

function showPhone() {
  const phone = phoneFrom(location.hash);
  if (!phone) return;
  const link = Object.assign(document.createElement("a"), { href: phone.href, textContent: phone.text });
  const place = document.querySelector("[data-phone]");
  place.replaceChildren(link);
  place.hidden = false;
}

function printAs(paper) {
  root.dataset.paper = paper;
  window.print();
}

showPhone();
document.querySelector("[data-tools]").hidden = false;
for (const button of document.querySelectorAll("[data-print]")) button.addEventListener("click", () => printAs(button.dataset.print));
addEventListener("afterprint", () => delete root.dataset.paper);
