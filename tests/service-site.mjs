import { createServer } from "node:http";
import { text } from "node:stream/consumers";
import { setTimeout as wait } from "node:timers/promises";
import { CONVERSATION } from "../content/partnership.mjs";
import { readSite, sendContent } from "./site-server.mjs";

const PATIENCE_MS = 30000;
const CAPTCHA_ADDRESS = /https:\/\/challenges[^"]+/;
const CAPTCHA = `window.turnstile = {
  render(place, answer) {
    if (window.isCaptchaHard) answer["before-interactive-callback"]?.();
    else setTimeout(() => answer.callback?.("ficha"), 10);
    place.dataset.appearance = answer.appearance;
    return place;
  },
  getResponse: () => (window.isCaptchaHard ? "" : "ficha"),
  reset: () => {},
  remove: () => {},
};`;

const limiter = { limit: async () => ({ success: true }) };

export const settingsFor = (origin) => ({
  ALLOWED_ORIGIN: origin, SENDER: "a", TURNSTILE_SECRET: "b", WHATSAPP_NUMBER: "5500000000000", PASS_SECRET: "c", RESEND_KEY: "d", OWNER_EMAIL: "dono@example.org",
  CALENDAR_URL: "https://agenda.example", CALENDAR_KEY: "e", LIMITER: limiter, RECIPIENT_LIMITER: limiter, READER_LIMITER: limiter,
});

function readAsset(path, origin) {
  if (path === "/captcha-falso.js") return CAPTCHA;
  const content = readSite(path);
  if (path === "/assets/js/captcha.js") return content.toString().replace(CAPTCHA_ADDRESS, "/captcha-falso.js");
  return path.endsWith("/") ? content?.toString().replace(`connect-src ${CONVERSATION.endpoint}`, `connect-src ${origin}`).replaceAll(CONVERSATION.endpoint, `${origin}/api`) : content;
}

export async function serveSite({ world, service, settings = {} }) {
  const server = createServer(async (request, response) => {
    const origin = `http://${request.headers.host}`;
    const { pathname } = new URL(request.url, origin);
    if (pathname.startsWith("/api/") && world.isDown) {
      response.writeHead(503).end();
      return;
    }
    if (pathname.startsWith("/api/")) {
      const answer = await service(new Request(`${origin}${pathname.slice(4)}`, { method: "POST", headers: { Origin: request.headers.origin ?? "" }, body: await text(request) }), { ...settingsFor(origin), ...settings });
      response.writeHead(answer.status, Object.fromEntries(answer.headers)).end(await answer.text());
      return;
    }
    sendContent(response, pathname, readAsset(pathname, origin));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { server, origin: `http://localhost:${server.address().port}` };
}

export async function openStage(chrome, address, { screen, ready, patience = PATIENCE_MS }) {
  const page = await chrome.open(address, screen);
  const until = async (check) => {
    for (const limit = Date.now() + patience; Date.now() < limit; ) {
      if (await page.run(`() => Boolean(${check})`)) return;
      await wait(40);
    }
    throw new Error(`nunca aconteceu: ${check}`);
  };
  const isAt = (step) => until(`document.querySelector('[data-step="${step}"]')?.hidden === false`);
  const fill = async (values) => {
    for (const [name, value] of Object.entries(values)) {
      await page.run((field) => document.querySelector(`[name="${field}"]`).select(), name);
      await page.type(value);
    }
  };
  const notice = () => page.run(() => document.querySelector("[data-step]:not([hidden]) [data-status]").textContent);
  await until(`document.readyState === "complete" && document.querySelector('${ready}')`);
  return { ...page, until, isAt, fill, notice };
}
