import { test } from "node:test";
import assert from "node:assert/strict";
import { digest, seededRandom } from "../assets/js/random.js";

test("a mesma semente repete a mesma sequência", () => {
  const first = seededRandom(7);
  const second = seededRandom(7);
  assert.deepEqual(Array.from({ length: 5 }, first), Array.from({ length: 5 }, second));
});

test("os sorteios ficam entre 0 e 1", () => {
  const random = seededRandom(20261221);
  for (let draw = 0; draw < 1000; draw += 1) {
    const value = random();
    assert.ok(value >= 0 && value < 1);
  }
});

test("o resumo publicado é o da semente publicada", () => {
  assert.equal(digest(20261221), "9b7ce033");
  assert.notEqual(digest(20261222), "9b7ce033");
});
