import { test } from "node:test";
import assert from "node:assert/strict";
import { createFilaments } from "../assets/js/filaments.js";
import { seededRandom } from "../assets/js/random.js";

const options = { count: 40, reaching: 0.5, spread: 300, coreRadius: 20, from: 200, to: 340, waviness: 1, steps: 24 };
const draw = (seed) => createFilaments(options, seededRandom(seed));

test("a mesma semente desenha os mesmos filamentos", () => {
  assert.deepEqual(draw(11), draw(11));
  assert.notDeepEqual(draw(11), draw(12));
});

test("todo filamento tem pontos e tom entre frio e quente", () => {
  const filaments = draw(11);
  assert.equal(filaments.length, options.count);
  for (const { points } of filaments) {
    assert.ok(points.length > 1);
    for (const { warmth, strength } of points) {
      assert.ok(warmth >= 0 && warmth <= 1);
      assert.ok(strength >= 0 && strength <= 1);
    }
  }
});

test("cada filamento vem da ponta para o núcleo, sem voltar atrás", () => {
  for (const { points } of draw(11)) {
    points.forEach(({ x, y, radius }, index) => {
      assert.ok(Math.abs(Math.hypot(x, y) - radius) < 0.001);
      assert.ok(index === 0 || radius < points[index - 1].radius);
    });
  }
});

test("quem alcança o núcleo termina no raio dele; os outros param antes", () => {
  for (const { reaches, points } of draw(11)) {
    const { x, y } = points.at(-1);
    const distance = Math.hypot(x, y);
    if (reaches) assert.ok(Math.abs(distance - options.coreRadius) < 0.001);
    else assert.ok(distance > options.coreRadius);
  }
});
