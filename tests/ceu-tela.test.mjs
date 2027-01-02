import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, describe, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { OPENING, SCENES } from "../assets/js/sky-timeline.js";
import { chromePath, startChrome } from "../tools/chrome.mjs";
import { readSite, sendContent } from "./site-server.mjs";

const PATIENCE_MS = 30000;
const PAGES_AT_ONCE = 3;
const WHOLE_SHOW = SCENES.reduce((total, { seconds }) => total + seconds, OPENING.seconds);
const SCREENS = [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 1024, height: 768 },
  { width: 1120, height: 800 },
  { width: 1440, height: 900 },
];

const NARROW_SCREENS = [
  { width: 360, height: 640, scale: "100" },
  { width: 390, height: 844, scale: "100" },
  { width: 390, height: 844, scale: "125" },
  { width: 768, height: 1024, scale: "100" },
];

const inkOf = () => {
  const canvas = document.querySelector("canvas[data-sky]");
  const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
  return data.reduce((sum, value) => sum + value, 0);
};

const framesDrawnAfterRest = async () => {
  const pause = (duration) => new Promise((resolve) => setTimeout(resolve, duration));
  const context = document.querySelector("canvas[data-sky]").getContext("2d");
  const { clearRect } = context;
  let frames = 0;
  context.clearRect = (...area) => {
    frames += 1;
    clearRect.apply(context, area);
  };
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await pause(400);
  frames = 0;
  await pause(400);
  return frames;
};

const nextDrawnFrame = async () => {
  await document.fonts.ready;
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
};

const strongestOverText = async (seconds) => {
  const { createSky } = await import("/assets/js/sky.js");
  await document.fonts.ready;
  const original = document.querySelector("canvas[data-sky]");
  const canvas = original.cloneNode();
  original.after(canvas);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const sky = createSky(canvas);
  sky.prepare();
  const area = canvas.getBoundingClientRect();
  const scale = canvas.width / area.width;
  const range = document.createRange();
  const lines = [...document.querySelectorAll(".hero-copy > :is(h1, p), .hero-copy a, .hero .facts :is(dt, dd)")].flatMap((element) => {
    range.selectNodeContents(element);
    return [...range.getClientRects()];
  });
  let strongest = 0;
  for (let time = 0; time < seconds; time += 0.5) {
    sky.draw(time, 0);
    for (const { left, top, width, height } of lines) {
      const { data } = context.getImageData((left - area.left) * scale, (top - area.top) * scale, width * scale, height * scale);
      for (let index = 3; index < data.length; index += 4) strongest = Math.max(strongest, data[index]);
    }
  }
  canvas.remove();
  return strongest / 255;
};

const closestToGoldenLine = async (seconds) => {
  const { createSky } = await import("/assets/js/sky.js");
  await document.fonts.ready;
  const original = document.querySelector("canvas[data-sky]");
  const canvas = original.cloneNode();
  original.after(canvas);
  const context = canvas.getContext("2d");
  const fillText = context.fillText.bind(context);
  const words = [];
  context.fillText = (text, x, y) => {
    const { actualBoundingBoxAscent, actualBoundingBoxDescent, width } = context.measureText(text);
    words.push({ left: x, right: x + width, top: y - actualBoundingBoxAscent, bottom: y + actualBoundingBoxDescent });
    fillText(text, x, y);
  };
  const sky = createSky(canvas);
  sky.prepare();
  for (let time = 0; time < seconds; time += 0.5) sky.draw(time, 0);
  const area = canvas.getBoundingClientRect();
  const ray = document.querySelector("[data-ray]");
  const line = Array.from({ length: 900 }, (_, step) => ray.getPointAtLength(step).matrixTransform(ray.getScreenCTM())).map(({ x, y }) => ({ x: x - area.left, y: y - area.top }));
  canvas.remove();
  const distanceTo = ({ left, right, top, bottom }) => Math.min(...line.map(({ x, y }) => Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom))));
  return Math.min(...words.map(distanceTo));
};

describe("o céu do topo na tela, com o Chrome", { skip: !chromePath && "Chrome não encontrado", concurrency: PAGES_AT_ONCE }, () => {
  let chrome;
  let server;
  let port;
  let visits = 0;

  before(async () => {
    chrome = await startChrome();
    server = createServer((request, response) => {
      const { pathname } = new URL(request.url, "http://localhost");
      sendContent(response, pathname, readSite(pathname));
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    port = server.address().port;
  });

  after(async () => {
    await chrome.close();
    server.close();
  });

  const ownOrigin = () => `http://page${(visits += 1)}.localhost:${port}`;

  async function visit(path = "/", screen) {
    const page = await chrome.open(`${ownOrigin()}${path}`, screen);
    const until = async (check) => {
      for (const limit = Date.now() + PATIENCE_MS; Date.now() < limit; await wait(40)) if (await page.run(check)) return;
      throw new Error(`nunca aconteceu: ${check}`);
    };
    await until(() => document.readyState === "complete");
    return { ...page, until };
  }

  for (const screen of SCREENS) {
    test(`nenhuma cena passa por cima dos textos em ${screen.width} px`, async () => {
      const page = await visit("/", screen);
      const strongest = await page.run(strongestOverText, WHOLE_SHOW);
      assert.ok(strongest < 0.04, `${strongest}`);
    });
  }

  for (const { scale, ...screen } of NARROW_SCREENS) {
    test(`a linha dourada não encosta nos nomes em ${screen.width} px, com texto em ${scale}%`, async () => {
      const page = await visit("/", screen);
      await page.run((value) => document.querySelector(`[data-prefs] input[name="scale"][value="${value}"]`).click(), scale);
      await page.run(nextDrawnFrame);
      const distance = await page.run(closestToGoldenLine, WHOLE_SHOW);
      assert.ok(distance > 8, `${distance} px`);
    });
  }

  test("o céu se move no topo e para quando o topo sai da tela", async () => {
    const page = await visit();
    await page.until(inkOf);
    await page.run(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await page.until(() => document.querySelector("canvas[data-sky]").getBoundingClientRect().bottom < 0);
    assert.equal(await page.run(framesDrawnAfterRest), 0);
  });

  test("com movimento reduzido o céu fica apagado e a rede inteira, e volta quando a pessoa libera", async () => {
    const page = await visit();
    const choose = (value) => page.run((choice) => document.querySelector(`[data-prefs] input[name="motion"][value="${choice}"]`).click(), value);
    await page.until(inkOf);
    await choose("reduced");
    await page.until(`() => (${inkOf})() === 0`);
    await wait(300);
    assert.equal(await page.run(inkOf), 0);
    assert.equal(await page.run(() => document.querySelector('[data-burst="hero"]').style.opacity), "1");
    await choose("auto");
    await page.until(inkOf);
  });
});
