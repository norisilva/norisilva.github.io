import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, describe, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { chromePath, startChrome } from "../tools/chrome.mjs";
import { readSite, sendContent } from "./site-server.mjs";

const PHONE = { width: 390, height: 844 };
const TABLET = { width: 820, height: 1100 };
const SCREENS_ON_COMPUTER = 13;
const SCREENS_ON_PHONE = 15;
const RESEARCH_TAB = "#entrega [role=tab]:last-child";

const isReady = () => document.documentElement.dataset.js === "on";
const isVisible = (selector) => document.querySelector(selector).getClientRects().length > 0;
const pageInScreens = () => document.documentElement.scrollHeight / innerHeight;
const sidewaysOverflow = () => document.documentElement.scrollWidth - innerWidth;

describe("menos rolagem na tela, com o Chrome", { skip: !chromePath && "Chrome não encontrado" }, () => {
  let chrome;
  let server;

  before(async () => {
    chrome = await startChrome();
    server = createServer(({ url }, response) => {
      const { pathname } = new URL(url, "http://localhost");
      sendContent(response, pathname, readSite(pathname));
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  });

  after(async () => {
    await chrome.close();
    server.close();
  });

  async function until(page, condition, ...values) {
    for (let attempt = 0; attempt < 60; attempt += 1) {
      if (await page.run(condition, ...values)) return;
      await wait(50);
    }
    assert.fail(`nunca aconteceu: ${condition}`);
  }

  async function open(path, screen) {
    const page = await chrome.open(`http://localhost:${server.address().port}${path}`, screen);
    await until(page, isReady);
    return page;
  }

  test("a página ficou mais curta no computador e no celular, sem rolar para o lado", async () => {
    for (const [screen, limit] of [[{ width: 1280, height: 800 }, SCREENS_ON_COMPUTER], [PHONE, SCREENS_ON_PHONE], [TABLET, Infinity]]) {
      const page = await open("/", screen);
      const screens = await page.run(pageInScreens);
      assert.ok(screens < limit, `${screens} telas em ${screen.width}`);
      assert.ok((await page.run(sidewaysOverflow)) <= 0, `${screen.width}`);
    }
  });

  test("a aba troca o painel com clique e com as setas do teclado", async () => {
    const page = await open("/");
    await page.click(RESEARCH_TAB);
    assert.deepEqual(await page.run(() => [...document.querySelectorAll("#entrega [role=tabpanel]")].map((panel) => panel.getClientRects().length > 0)), [false, true]);
    await page.press("left");
    assert.deepEqual(await page.run(() => [document.activeElement.getAttribute("aria-selected"), document.activeElement.matches(":first-child")]), ["true", true]);
    assert.deepEqual(await page.run(() => [...document.querySelectorAll("#entrega [role=tab]")].map(({ tabIndex }) => tabIndex)), [0, -1]);
  });

  test("o número dentro da aba também troca o painel", async () => {
    const page = await open("/");
    await page.click("#entrega-pesquisa-aba strong");
    assert.equal(await page.run(isVisible, "#entrega-pesquisa"), true);
  });

  test("a seta com Alt continua sendo o voltar do navegador", async () => {
    const page = await open("/");
    await page.click(RESEARCH_TAB);
    const isKept = await page.run((selector) => document.querySelector(selector).dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", altKey: true, bubbles: true, cancelable: true })), RESEARCH_TAB);
    assert.equal(isKept, true);
    assert.equal(await page.run(isVisible, "#entrega [role=tabpanel]:last-child"), true);
  });

  test("a busca acha uma palestra", async () => {
    const page = await open("/");
    await page.click('[data-action="open-palette"]');
    await until(page, () => document.querySelector("dialog[data-palette]").open);
    await page.type("Java Streams e Clean Code");
    await page.press("enter");
    await until(page, () => {
      const box = document.querySelector("#conteudo .reference").getBoundingClientRect();
      return box.top >= 0 && box.bottom <= innerHeight;
    });
  });

  const hiddenTexts = () => [...document.querySelectorAll(".tab-panel, .tab-panel > h3, .cycles, .foldable")].filter((item) => !item.checkVisibility({ contentVisibilityAuto: true })).map(({ className, textContent }) => `${className}: ${textContent.slice(0, 40)}`);

  test("sem JavaScript, nada fica escondido nas abas nem fora dos trilhos", async () => {
    const page = await open("/");
    await page.reloadWithoutScripts();
    assert.deepEqual((await page.run(hiddenTexts)).filter((text) => !text.startsWith("cycles")), []);
    assert.deepEqual(await page.run(() => [...document.querySelectorAll("[data-rail]")].filter((rail) => rail.scrollWidth > rail.clientWidth + 2).map((rail) => rail.ariaLabel)), []);
    assert.ok((await page.run(sidewaysOverflow)) <= 0);
  });

  test("no papel saem todos os painéis com título, os ciclos e os trilhos inteiros", async () => {
    const page = await open("/", PHONE);
    await page.print();
    assert.deepEqual(await page.run(hiddenTexts), []);
  });

  test("a busca abre a aba que estava escondida", async () => {
    const page = await open("/");
    await page.click('[data-action="open-palette"]');
    await until(page, () => document.querySelector("dialog[data-palette]").open);
    await page.type("pesquisa e desenvolvimento");
    await page.press("enter");
    await until(page, isVisible, "#entrega-pesquisa");
  });

  test("o endereço antigo da observabilidade mostra o cartão dela", async () => {
    const page = await open("/#observabilidade");
    await until(page, () => {
      const card = document.querySelector("#observabilidade").getBoundingClientRect();
      return card.left >= 0 && card.right <= innerWidth && card.top >= 0 && card.bottom <= innerHeight;
    });
  });

  test("os botões do trilho andam, e param nas pontas", async () => {
    const page = await open("/");
    const ends = () => [...document.querySelectorAll("#metodo [data-slide]")].map((button) => button.getAttribute("aria-disabled"));
    assert.deepEqual(await page.run(ends), ["true", "false"]);
    await page.click("#metodo [data-slide='1']");
    await until(page, () => document.querySelector("#metodo [data-rail]").scrollLeft > 100);
    await until(page, () => document.querySelector("#metodo [data-slide='-1']").getAttribute("aria-disabled") === "false");
    await page.run(() => document.querySelector("#metodo [data-rail]").scrollTo({ left: 99999, behavior: "instant" }));
    await until(page, () => document.querySelector("#metodo [data-slide='1']").getAttribute("aria-disabled") === "true");
  });

  test("quatro marcos da carreira ficam à vista, e o começo abre com um toque, no computador e no celular", async () => {
    for (const screen of [undefined, PHONE]) {
      const page = await open("/", screen);
      const shown = () => [...document.querySelectorAll(".role")].filter((role) => role.getClientRects().length > 0).length;
      assert.equal(await page.run(shown), 4);
      await page.click("#trajetoria [data-action='toggle-fold']");
      assert.equal(await page.run(shown), 6);
      assert.equal(await page.run(() => document.querySelector("#trajetoria [data-action]").getAttribute("aria-expanded")), "true");
    }
  });
});
