import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, describe, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { chromePath, startChrome } from "../tools/chrome.mjs";
import { readSite, sendContent } from "./site-server.mjs";

const SCREENS = [
  { name: "computador", width: 1440, height: 900 },
  { name: "computador estreito", width: 1180, height: 800 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "celular", width: 390, height: 844 },
  { name: "celular com texto maior", width: 390, height: 844, scale: "125" },
  { name: "celular pequeno", width: 320, height: 640, smallestLetter: 12 },
];
const SMALLEST_GAP = 8;
const SMALLEST_TARGET = 24;
const SMALLEST_LETTER = 13;

function measure() {
  const scene = document.querySelector(".roots");
  const drawings = [...scene.querySelectorAll("svg")].filter((drawing) => drawing.getClientRects().length > 0);
  const ray = document.querySelector("[data-ray]");
  const matrix = ray.getScreenCTM();
  const length = ray.getTotalLength();
  const points = Array.from({ length: Math.ceil(length / 4) }, (_, index) => ray.getPointAtLength(index * 4).matrixTransform(matrix));
  const texts = [scene.querySelector("h3"), ...drawings.flatMap((drawing) => [...drawing.querySelectorAll("text")])].map((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const { left, right, top, bottom } = range.getBoundingClientRect();
    return { text: element.textContent, left, right, top, bottom };
  });
  const gapTo = ({ left, right, top, bottom }) => Math.min(...points.map(({ x, y }) => Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom))));
  const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const target = drawings[0].querySelector("a").getBoundingClientRect();
  return {
    drawings: drawings.length,
    gaps: texts.map((box) => ({ text: box.text, gap: gapTo(box) })),
    outside: texts.filter(({ left, right }) => left < 0 || right > innerWidth).map(({ text }) => text),
    overlapping: texts.flatMap((a, index) => texts.slice(index + 1).filter((b) => overlaps(a, b)).map((b) => `${a.text} / ${b.text}`)),
    letter: Math.min(...[...drawings[0].querySelectorAll("text")].map((text) => text.getScreenCTM().a * parseFloat(getComputedStyle(text).fontSize))),
    target: Math.min(target.width, target.height),
    pageOverflows: document.documentElement.scrollWidth > innerWidth,
  };
}

describe("o legado na tela, com o Chrome", { skip: !chromePath && "Chrome não encontrado" }, () => {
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

  for (const { name, scale = "100", smallestLetter = SMALLEST_LETTER, ...screen } of SCREENS) {
    for (const path of ["/", "/en/"]) {
      test(`${name}, ${path}: a linha dourada não toca o texto e nada fica cortado`, async () => {
        const page = await chrome.open(`http://localhost:${server.address().port}${path}`, screen);
        while (!(await page.run(() => document.querySelector("[data-ray]")?.getAttribute("d")))) await wait(40);
        await page.run(async (size) => {
          document.documentElement.dataset.scale = size;
          await new Promise((resolve) => setTimeout(resolve, 200));
        }, scale);
        const seen = await page.run(measure);
        await page.close();
        assert.equal(seen.drawings, 1);
        assert.deepEqual(seen.gaps.filter(({ gap }) => gap < SMALLEST_GAP), []);
        assert.deepEqual(seen.outside, []);
        assert.deepEqual(seen.overlapping, []);
        assert.ok(seen.letter >= smallestLetter, `letra de ${seen.letter}px`);
        assert.ok(seen.target >= SMALLEST_TARGET, `${seen.target}px`);
        assert.equal(seen.pageOverflows, false);
      });
    }
  }
});
