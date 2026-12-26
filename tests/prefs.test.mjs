import { test } from "node:test";
import assert from "node:assert/strict";
import en from "../content/en.mjs";
import pt from "../content/pt.mjs";
import { DEFAULTS, OPTIONS, nextValue, resolve, sanitize, withChoice } from "../assets/js/prefs.js";

const CALM_SYSTEM = { prefersMoreContrast: false };
const CONTRAST_SYSTEM = { prefersMoreContrast: true };

test("sem nada escolhido valem os padrões: tema escuro, contraste padrão, movimento do sistema, escala 100", () => {
  for (const raw of [undefined, null, "texto solto", 5]) {
    assert.deepEqual(sanitize(raw), {});
    assert.deepEqual(resolve(sanitize(raw), CALM_SYSTEM), { theme: "dark", contrast: "standard", motion: "auto", scale: "100" });
  }
});

test("do que estava guardado só ficam as opções conhecidas", () => {
  assert.deepEqual(sanitize({ theme: "neon", contrast: "more", scale: "125", extra: 1 }), { contrast: "more", scale: "125" });
});

test("escolher uma opção devolve escolhas novas, sem mexer nas antigas", () => {
  const before = { theme: "light" };
  assert.deepEqual(withChoice(before, "scale", "112"), { theme: "light", scale: "112" });
  assert.deepEqual(before, { theme: "light" });
});

test("escolha inválida não muda nada", () => {
  const before = { theme: "light" };
  assert.deepEqual(withChoice(before, "theme", "roxo"), before);
  assert.deepEqual(withChoice(before, "cor", "light"), before);
});

test("a próxima opção anda em círculo, para os atalhos da paleta de comandos", () => {
  assert.equal(nextValue(DEFAULTS, "theme"), "light");
  assert.equal(nextValue({ ...DEFAULTS, theme: "system" }, "theme"), "dark");
  assert.equal(nextValue({ ...DEFAULTS, scale: "125" }, "scale"), "100");
  for (const name of Object.keys(OPTIONS)) assert.ok(OPTIONS[name].includes(nextValue(DEFAULTS, name)));
});

test("sem escolha de contraste vale o pedido do sistema, mesmo depois de escolher outra coisa", () => {
  const chosen = withChoice({}, "theme", "light");
  assert.equal(resolve(chosen, CONTRAST_SYSTEM).contrast, "more");
  assert.equal(resolve(chosen, CALM_SYSTEM).contrast, "standard");
});

test("a escolha de contraste vence o pedido do sistema", () => {
  assert.equal(resolve({ contrast: "standard" }, CONTRAST_SYSTEM).contrast, "standard");
});

test("o painel mostra exatamente as opções que o código conhece, nos dois idiomas", () => {
  const known = Object.entries(OPTIONS).map(([name, values]) => [name, [...values].sort()]);
  for (const { preferences } of [pt, en]) {
    assert.deepEqual(preferences.map(({ name, options }) => [name, Object.keys(options).sort()]), known);
  }
});
