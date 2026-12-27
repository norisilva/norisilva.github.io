import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname } from "node:path";
import { text } from "node:stream/consumers";
import { after, before, describe, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { createService } from "../cloudflare/conversation/worker.js";
import { chromePath, startChrome } from "../tools/chrome.mjs";
import { ROOT } from "./helpers.mjs";

const PATIENCE_MS = 10000;
const PHONE = { width: 390, height: 844 };
const SMALL_PHONE = { width: 360, height: 640 };
const LARGE_TEXT = JSON.stringify({ scale: "125" });
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2" };
const CAPTCHA_ADDRESS = /https:\/\/challenges[^"]+/;
const CAPTCHA = `window.turnstile = {
  render(place, answer) {
    if (window.isCaptchaHard) answer["before-interactive-callback"]();
    else setTimeout(() => answer.callback("ficha"), 10);
  },
  remove: () => {},
};`;
const PERSON = { name: "Marina Costa", company: "Empresa Exemplo", email: "marina@empresa-exemplo.com.br" };
const MESSAGE = "Semana de tecnologia da empresa, em abril, para 200 pessoas.";

function fakeProviders() {
  const world = { asked: [], letters: [], bookings: [], refusal: null, isDown: false, isCalendarDown: false, now: Date.now() };
  const answers = {
    busy: () => ({ ok: !world.isCalendarDown, busy: [] }),
    hold(call) {
      if (world.refusal) return { refused: world.refusal };
      world.bookings.push(call);
      return {};
    },
  };
  const send = async (url, init) => {
    if (url.includes("turnstile")) return Response.json({ success: true, hostname: "localhost" });
    const body = JSON.parse(init.body);
    if (url.includes("resend")) world.letters.push(body);
    else world.asked.push(body.action);
    return Response.json(url.includes("resend") ? {} : { ok: true, ...answers[body.action]?.(body) });
  };
  return { world, service: createService({ send, clock: () => world.now, newId: () => crypto.randomUUID() }) };
}

const settingsFor = (origin) => {
  const limiter = { limit: async () => ({ success: true }) };
  return { ALLOWED_ORIGIN: origin, SENDER: "a", TURNSTILE_SECRET: "b", WHATSAPP_NUMBER: "5500000000000", PASS_SECRET: "c", RESEND_KEY: "d", OWNER_EMAIL: "dono@example.org", CALENDAR_URL: "https://agenda.example", CALENDAR_KEY: "e", LIMITER: limiter, RECIPIENT_LIMITER: limiter };
};

function readAsset(path, origin) {
  if (path === "/captcha-falso.js") return CAPTCHA;
  const file = `${ROOT}${path.endsWith("/") ? `${path}index.html` : path}`;
  if (!existsSync(file)) return null;
  if (path === "/assets/js/captcha.js") return readFileSync(file, "utf8").replace(CAPTCHA_ADDRESS, "/captcha-falso.js");
  return file.endsWith(".html") ? readFileSync(file, "utf8").replace(/data-endpoint="[^"]+"/, `data-endpoint="${origin}/api"`) : readFileSync(file);
}

function siteServer({ world, service }) {
  return createServer(async (request, response) => {
    const origin = `http://${request.headers.host}`;
    const { pathname } = new URL(request.url, origin);
    if (pathname.startsWith("/api/") && world.isDown) {
      response.writeHead(503).end();
      return;
    }
    if (pathname.startsWith("/api/")) {
      const answer = await service(new Request(`${origin}${pathname.slice(4)}`, { method: "POST", headers: { Origin: origin }, body: await text(request) }), settingsFor(origin));
      response.writeHead(answer.status, Object.fromEntries(answer.headers)).end(await answer.text());
      return;
    }
    const content = readAsset(pathname, origin);
    response.writeHead(content === null ? 404 : 200, { "Content-Type": TYPES[extname(pathname) || ".html"] ?? "application/octet-stream" }).end(content);
  });
}

describe("a conversa na tela, com o Chrome", { skip: !chromePath && "Chrome não encontrado", concurrency: true }, () => {
  let chrome;
  const servers = [];

  before(async () => {
    chrome = await startChrome();
  });

  after(async () => {
    await chrome.close();
    for (const server of servers) server.close();
  });

  async function visit(path = "/", screen) {
    const { world, service } = fakeProviders();
    const server = siteServer({ world, service });
    servers.push(server);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const origin = `http://localhost:${server.address().port}`;

    async function openAt(address) {
      const page = await chrome.open(address, screen);
      const until = async (check) => {
        for (const limit = Date.now() + PATIENCE_MS; Date.now() < limit; ) {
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
      await until('document.readyState === "complete" && document.querySelector("[data-conversation][data-busy]")');
      return { ...page, until, isAt, fill, notice };
    }

    async function askConfirmation(page) {
      await page.click('[data-subject="talk"]');
      await page.fill({ message: MESSAGE });
      await page.click('[data-step="message"] [type="submit"]');
      await page.isAt("person");
      await page.fill(PERSON);
      await page.press("enter");
      await page.isAt("inbox");
      return world.letters.at(-1).html.match(/href="([^"]+)"/)[1];
    }

    const page = await openAt(`${origin}${path}`);
    return { ...page, world, origin, openAt, confirm: async () => openAt(await askConfirmation(page)) };
  }

  test("do assunto ao horário pedido", async () => {
    const { world, confirm } = await visit();
    const page = await confirm();
    await page.isAt("choice");
    assert.equal(await page.run(() => location.hash), "");
    assert.deepEqual(await page.run(() => [...document.querySelectorAll("[data-answer]")].map((answer) => answer.textContent)), ["Palestra", MESSAGE, "Marina Costa, Empresa Exemplo", "WhatsApp, vídeo ou mensagem"]);
    await page.click('[data-channel="times"]');
    await page.isAt("times");
    await page.click("[data-times] label:nth-child(2)");
    await page.click('[data-step="times"] [type="submit"]');
    await page.isAt("booking-sent");
    assert.equal(world.bookings.length, 1);
    assert.equal(await page.run(() => document.activeElement.textContent), "Pedido enviado");
    assert.match(await page.run(() => document.querySelector('[data-step="booking-sent"] p').textContent), /-feira|sábado/i);
  });

  test("mandar só a mensagem fecha a trilha com o que foi escolhido", async () => {
    const { confirm } = await visit();
    const page = await confirm();
    await page.isAt("choice");
    await page.click('[data-channel="message"]');
    await page.isAt("message-sent");
    assert.equal(await page.run(() => [...document.querySelectorAll("[data-answer]")].at(-1).textContent), "Só a mensagem");
  });

  test("campo vazio não avança", async () => {
    const page = await visit();
    await page.click('[data-subject="other"]');
    await page.click('[data-step="message"] [type="submit"]');
    assert.equal(await page.run(() => document.querySelector('[data-step="message"]').hidden), false);
    assert.equal(await page.run(() => document.activeElement.name), "message");
    for (const text of [" ".repeat(30), `Um café${" ".repeat(30)}`, "Quero conversar com "]) {
      await page.fill({ message: text });
      await page.click('[data-step="message"] [type="submit"]');
      assert.equal(await page.run(() => document.querySelector('[data-step="message"]').hidden), false, text);
    }
    assert.match(await page.run(() => document.activeElement.validationMessage), /um pouco mais/);
    await page.fill({ message: `${MESSAGE} ` });
    await page.click('[data-step="message"] [type="submit"]');
    await page.isAt("person");
  });

  test("espaço sobrando não conta no tamanho da mensagem nem aparece na trilha", async () => {
    const page = await visit();
    await page.click('[data-subject="talk"]');
    await page.fill({ message: "Palestra\n\n\n\nabril 2027" });
    await page.click('[data-step="message"] [type="submit"]');
    assert.equal(await page.run(() => document.querySelector('[data-step="message"]').hidden), false);
    await page.fill({ message: MESSAGE });
    await page.click('[data-step="message"] [type="submit"]');
    await page.isAt("person");
    await page.fill({ ...PERSON, name: "Marina  Costa ", company: " Empresa Exemplo " });
    await page.click('[data-step="person"] [type="submit"]');
    await page.isAt("inbox");
    assert.equal(await page.run(() => document.querySelectorAll("[data-answer]")[2].textContent), "Marina Costa, Empresa Exemplo");
  });

  test("com texto grande no celular, o título de cada etapa fica à vista", async () => {
    const { confirm, run } = await visit("/", SMALL_PHONE);
    await run((prefs) => localStorage.setItem("ns:prefs", prefs), LARGE_TEXT);
    const page = await confirm();
    const titlePlace = () => page.run(async () => {
      await new Promise((resolve) => setTimeout(resolve, 900));
      const { tagName } = document.activeElement;
      const { top, bottom } = document.activeElement.getBoundingClientRect();
      const { bottom: ceiling } = document.querySelector("header").getBoundingClientRect();
      const isInView = tagName === "H3" && top >= ceiling && bottom <= innerHeight;
      return isInView ? "à vista" : `${tagName} de ${top} a ${bottom}, entre ${ceiling} e ${innerHeight}`;
    });
    await page.isAt("choice");
    assert.equal(await titlePlace(), "à vista", "escolha");
    await page.click('[data-channel="times"]');
    await page.isAt("times");
    assert.equal(await titlePlace(), "à vista", "horários");
  });

  test("quem quer corrigir o e-mail pode voltar durante a verificação", async () => {
    const page = await visit();
    await page.click('[data-subject="talk"]');
    await page.fill({ message: MESSAGE });
    await page.click('[data-step="message"] [type="submit"]');
    await page.fill(PERSON);
    await page.run(() => {
      window.isCaptchaHard = true;
    });
    await page.click('[data-step="person"] [type="submit"]');
    await page.until('document.querySelector(\'[data-step="person"] [data-status]\').textContent');
    assert.match(await page.notice(), /clique/);
    await page.click('[data-step="person"] [data-go]');
    await page.isAt("message");
    assert.equal(page.world.letters.length, 0);
    await page.run(() => {
      window.isCaptchaHard = false;
    });
    await page.click('[data-step="message"] [type="submit"]');
    await page.click('[data-step="person"] [type="submit"]');
    await page.isAt("inbox");
  });

  test("serviço fora do ar na volta do e-mail: recarregar tenta de novo", async () => {
    const { world, openAt, origin, confirm } = await visit();
    const confirmed = await confirm();
    await confirmed.isAt("choice");
    const pass = world.letters.at(-1).html.match(/#conversa=([\w-]+)/)[1];
    world.isDown = true;
    const page = await openAt(`${origin}/#conversa=${pass}`);
    await page.until('document.querySelector(\'[data-step="subject"] [data-status]\').textContent');
    assert.match(await page.notice(), /não respondeu/);
    world.isDown = false;
    await page.run(() => location.reload());
    await page.isAt("choice");
  });

  test("clicar duas vezes vale uma", async () => {
    const { world, confirm } = await visit();
    const page = await confirm();
    await page.isAt("choice");
    const twice = (selector) => page.run((name) => {
      const button = document.querySelector(name);
      button.click();
      button.click();
    }, selector);
    const before = world.letters.length;
    await twice('[data-channel="times"]');
    await page.isAt("times");
    await page.click("[data-times] label:nth-child(1)");
    await twice('[data-step="times"] [type="submit"]');
    await page.isAt("booking-sent");
    await wait(300);
    assert.equal(world.bookings.length, 1);
    assert.equal(world.letters.length, before + 1);
    assert.deepEqual(world.asked, ["busy", "hold"]);
  });

  test("e-mail pessoal: o aviso aparece ligado ao campo, que recebe o foco", async () => {
    const page = await visit();
    await page.click('[data-subject="talk"]');
    await page.fill({ message: MESSAGE });
    await page.click('[data-step="message"] [type="submit"]');
    await page.fill({ ...PERSON, email: "marina@gmail.com" });
    await page.click('[data-step="person"] [type="submit"]');
    await page.until('document.querySelector(\'[name="email"][aria-invalid="true"]\')');
    assert.match(await page.notice(), /LinkedIn/);
    const [focused, described] = await page.run(() => [document.activeElement.name, document.activeElement.getAttribute("aria-describedby").split(" ").map((id) => document.getElementById(id).textContent).join(" ")]);
    assert.equal(focused, "email");
    assert.match(described, /LinkedIn/);
    assert.equal(page.world.letters.length, 0);
  });

  test("link vencido volta ao começo com o aviso, sem dizer que o e-mail foi confirmado", async () => {
    const { openAt, origin } = await visit();
    const page = await openAt(`${origin}/#conversa=forjado`);
    await page.until('document.querySelector(\'[data-step="subject"] [data-status]\').textContent');
    await page.isAt("subject");
    assert.match(await page.notice(), /venceu/);
    assert.equal(await page.run(() => document.querySelector("[data-answer]").textContent), "");
  });

  test("navegar para outra seção não mexe na conversa", async () => {
    const { confirm } = await visit();
    const page = await confirm();
    await page.isAt("choice");
    await page.click('[data-channel="times"]');
    await page.isAt("times");
    await page.run(() => {
      location.hash = "#parceria";
    });
    await wait(500);
    assert.equal(await page.run(() => document.querySelector('[data-step="times"]').hidden), false);
  });

  test("sem JavaScript, o cartão mostra só os canais públicos", async () => {
    const page = await visit();
    const shown = await page.run(() => {
      document.documentElement.removeAttribute("data-scripted");
      return [...document.querySelector("[data-conversation]").children].filter((part) => part.offsetHeight > 0).map((part) => part.textContent.trim().replace(/\s+/g, " "));
    });
    assert.deepEqual(shown, ["LinkedIn GitHub"]);
  });

  test("link que vence no meio do caminho também volta ao começo", async () => {
    const { world, confirm } = await visit();
    const page = await confirm();
    await page.isAt("choice");
    world.now += 5 * 60 * 60 * 1000;
    await page.click('[data-channel="message"]');
    await page.isAt("subject");
    assert.match(await page.notice(), /venceu/);
  });

  test("horário que acabou de ser ocupado: a lista é refeita e nada fica marcado", async () => {
    const { world, confirm } = await visit();
    const page = await confirm();
    await page.isAt("choice");
    await page.click('[data-channel="times"]');
    await page.isAt("times");
    await page.click("[data-times] label:nth-child(1)");
    world.refusal = "taken";
    await page.click('[data-step="times"] [type="submit"]');
    await page.until('document.querySelector(\'[data-step="times"] [data-status]\').textContent');
    assert.match(await page.notice(), /ocupado/);
    assert.equal(await page.run(() => document.querySelectorAll("[data-times] :checked").length), 0);
  });

  test("horário ocupado com a agenda fora do ar: o aviso diz o que houve", async () => {
    const { world, confirm } = await visit();
    const page = await confirm();
    await page.isAt("choice");
    await page.click('[data-channel="times"]');
    await page.isAt("times");
    await page.click("[data-times] label:nth-child(1)");
    Object.assign(world, { refusal: "taken", isCalendarDown: true });
    await page.click('[data-step="times"] [type="submit"]');
    await page.until('document.querySelector(\'[data-step="times"] [data-status]\').textContent');
    assert.match(await page.notice(), /não respondeu/);
  });

  test("no celular, a palavra e-mail não se parte entre duas linhas", async () => {
    const page = await visit("/", PHONE);
    const split = await page.run(() => {
      const card = document.querySelector("[data-conversation]");
      for (const step of card.querySelectorAll("[data-step]")) step.hidden = false;
      const texts = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
      const found = [];
      while (texts.nextNode()) {
        for (const { index, 0: word } of texts.currentNode.data.matchAll(/e-\u2060?mail/gi)) {
          const range = document.createRange();
          range.setStart(texts.currentNode, index);
          range.setEnd(texts.currentNode, index + word.length);
          if (new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size > 1) found.push(texts.currentNode.data);
        }
      }
      return found;
    });
    assert.deepEqual(split, []);
  });

  test("no celular, em inglês, nada passa da borda do cartão", async () => {
    const { confirm } = await visit("/en/", PHONE);
    const page = await confirm();
    await page.isAt("choice");
    await page.click('[data-channel="times"]');
    await page.isAt("times");
    const overflowing = await page.run(() => {
      const card = document.querySelector("[data-conversation]");
      const { left, right } = card.getBoundingClientRect();
      for (const step of card.querySelectorAll("[data-step]")) step.hidden = false;
      return [...card.querySelectorAll("[data-step] *")].filter((part) => {
        const box = part.getBoundingClientRect();
        return box.width > 1 && (box.right > right || box.left < left);
      }).map((part) => part.outerHTML.slice(0, 80));
    });
    assert.deepEqual(overflowing, []);
  });
});
