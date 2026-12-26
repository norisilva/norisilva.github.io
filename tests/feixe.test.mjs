import { test } from "node:test";
import assert from "node:assert/strict";
import { beamPath } from "../assets/js/beam-path.js";

const at = (x, y, shape = "curve") => ({ x, y, shape });

test("sem dois pontos não há feixe", () => {
  assert.equal(beamPath([], 40), "");
  assert.equal(beamPath([at(10, 10)], 40), "");
});

test("entre dois pontos a curva sai e chega na vertical", () => {
  assert.equal(beamPath([at(0, 0), at(100, 200)], 40), "M0 0C0 100 100 100 100 200");
});

test("canto vira reta com ponta arredondada", () => {
  assert.equal(beamPath([at(0, 0), at(0, 100, "corner"), at(200, 100, "corner"), at(200, 300)], 40), "M0 0L0 60Q0 100 40 100L160 100Q200 100 200 140C200 220 200 220 200 300");
});

test("canto apertado usa metade do trecho como raio", () => {
  assert.equal(beamPath([at(0, 0), at(0, 40, "corner"), at(30, 40, "corner"), at(30, 200)], 40), "M0 0L0 25Q0 40 15 40L15 40Q30 40 30 55C30 127.5 30 127.5 30 200");
});

test("queda herda o x do ponto anterior", () => {
  assert.equal(beamPath([at(50, 0), at(999, 100, "drop"), at(0, 100, "corner"), at(0, 300)], 20), "M50 0L50 80Q50 100 30 100L20 100Q0 100 0 120C0 210 0 210 0 300");
});

test("recomeço abre outro trecho", () => {
  assert.equal(beamPath([at(0, 0), at(0, 10), at(5, 50, "start"), at(5, 90)], 40), "M0 0C0 5 0 5 0 10M5 50C5 70 5 70 5 90");
});

test("a junta vira em ângulo reto, exatamente no ponto", () => {
  const path = beamPath([{ x: 0, y: 0, shape: "corner" }, { x: 200, y: 0, shape: "joint" }, { x: 200, y: 300, shape: "curve" }], 76);
  assert.match(path, /L200 0Q200 0 200 0C200 150 200 150 200 300$/);
});
