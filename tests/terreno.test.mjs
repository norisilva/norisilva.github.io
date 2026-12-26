import assert from "node:assert/strict";
import { test } from "node:test";
import { SCENE } from "../assets/js/landscape.js";

const PALETTE = { cold: "cold", cool: "cool", warm: "warm", blend: "lighter", strength: 1 };
const SCREEN = { width: SCENE.width / 2, height: SCENE.height / 2, scale: 2 };
const ROWS = 4;

const strokes = [];
const points = [];
const context = {
  canvas: {},
  clearRect() {},
  fillRect() {},
  fill() {},
  beginPath() {},
  setTransform: (...matrix) => (context.matrix = matrix),
  lineTo: (x, y) => points.push([x, y]),
  stroke: () => strokes.push({ color: context.strokeStyle, width: context.lineWidth }),
  getImageData: () => ({ data: [40, 90, 200, 255] }),
};

async function startWorker() {
  let receive;
  globalThis.OffscreenCanvas = class {
    getContext = () => context;
  };
  globalThis.addEventListener = (_type, listener) => (receive = listener);
  await import("../assets/js/terrain-worker.js");
  return (data) => receive({ data });
}

test("o terreno é pintado no tamanho da tela, com linhas e cores válidas", async () => {
  const send = await startWorker();
  send({ surface: new OffscreenCanvas() });
  assert.equal(strokes.length, 0);

  send({ scene: { ...SCREEN, palette: PALETTE, rows: ROWS } });
  assert.deepEqual([context.canvas.width, context.canvas.height], [SCENE.width, SCENE.height]);
  assert.deepEqual(context.matrix, [1, 0, 0, 1, 0, 0]);
  assert.ok(strokes.length >= ROWS * 100);
  assert.deepEqual(strokes.filter(({ color, width }) => !/^rgb\(\d+ \d+ \d+ \/ [01]\.\d{3}\)$/.test(color) || !(width > 0)), []);
  assert.deepEqual(points.filter((point) => !point.every(Number.isFinite)), []);
});
