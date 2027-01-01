import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, describe, test } from "node:test";
import { chromePath, startChrome } from "../tools/chrome.mjs";
import { readSite, sendContent } from "./site-server.mjs";

const PRINTER_MARGIN_PX = 30;

const spaceBelowText = async () => {
  if (document.readyState !== "complete") await new Promise((resolve) => addEventListener("load", resolve, { once: true }));
  await document.fonts.ready;
  const bottomOf = (element) => element.getBoundingClientRect().bottom;
  return bottomOf(document.querySelector(".sheet")) - Math.max(...[...document.querySelectorAll(".sheet li")].map(bottomOf));
};

describe("o currículo na folha A4, com o Chrome", { skip: !chromePath && "Chrome não encontrado" }, () => {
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

  test("sobra margem embaixo do texto para a impressora não cortar", async () => {
    const page = await chrome.open(`http://localhost:${server.address().port}/curriculo/`);
    const space = await page.run(spaceBelowText);
    assert.ok(space >= PRINTER_MARGIN_PX, `${space} px`);
  });
});
