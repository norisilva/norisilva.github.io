import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, describe, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { chromePath, startChrome } from "../tools/chrome.mjs";
import { readSite, sendContent } from "./site-server.mjs";

const PHONE = { width: 390, height: 844 };
const isMenuOpen = () => document.querySelector("[data-menu]").matches(":popover-open");

describe("o menu do topo na tela, com o Chrome", { skip: !chromePath && "Chrome não encontrado" }, () => {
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

  async function openMenu() {
    const page = await chrome.open(`http://localhost:${server.address().port}/`, PHONE);
    while (!(await page.run(() => document.documentElement.dataset.js === "on"))) await wait(40);
    await page.click(".menu-button");
    assert.ok(await page.run(isMenuOpen));
    return page;
  }

  test("o menu fecha quando a pessoa escolhe uma seção", async () => {
    const page = await openMenu();
    await page.run(() => document.querySelector('[data-menu] a[href$="#livro"]').click());
    assert.equal(await page.run(isMenuOpen), false);
    assert.equal(await page.run(() => location.hash), "#livro");
  });

  test("a ergonomia aberta pelo menu recebe o foco do teclado", async () => {
    const page = await openMenu();
    await page.run(() => document.querySelector("[data-menu] button").focus());
    await page.press("enter");
    assert.equal(await page.run(isMenuOpen), false);
    assert.ok(await page.run(() => document.querySelector("[data-prefs]").contains(document.activeElement)));
  });
});
