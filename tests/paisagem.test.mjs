import assert from "node:assert/strict";
import { test } from "node:test";
import { SCENE, createTerrain, project, seaShare } from "../assets/js/landscape.js";
import { ROUTE_MARKS, landscapeDrawing } from "../build/drawings/landscape.mjs";

const isInside = ({ x, y }) => x > 0 && x < SCENE.width && y > 0 && y < SCENE.height;

test("o terreno é sempre o mesmo", () => {
  const [first, second] = [createTerrain(), createTerrain()];
  for (const [x, z] of [[-9, 30], [0, 8], [4, 21], [14, 40]]) assert.equal(first(x, z), second(x, z));
});

test("o que está mais longe aparece mais alto e mais perto do centro", () => {
  const [near, far] = [project(3, 0, 8), project(3, 0, 40)];
  assert.ok(far.y < near.y);
  assert.ok(Math.abs(far.x - SCENE.width / 2) < Math.abs(near.x - SCENE.width / 2));
});

test("o mar fica à direita e a pista em terra firme", () => {
  assert.equal(seaShare(0, 10), 0);
  assert.equal(seaShare(20, 30), 1);
});

test("toda rota tem um ponto de rótulo dentro da cena", () => {
  const names = Object.keys(ROUTE_MARKS);
  assert.deepEqual(names.sort(), ["air", "exit", "factory", "people", "race", "rail", "road", "water"]);
  assert.deepEqual(names.filter((name) => !isInside(ROUTE_MARKS[name])), []);
});

test("a luz sai da pista pelo ponto mais baixo dela", () => {
  const [, track] = String(landscapeDrawing()).match(/<path id="route-race" d="([^"]+)"/);
  const heights = [...track.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(([, , y]) => Number(y));
  assert.ok(Math.abs(Math.max(...heights) - ROUTE_MARKS.exit.y) < 0.2);
});
