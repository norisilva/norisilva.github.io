import { test } from "node:test";
import assert from "node:assert/strict";
import { DOCUMENTS, apcaContrast, customProperties, isInSrgbGamut, oklchToSrgb, parseOklch, read } from "./helpers.mjs";

const tokensCss = read("assets/css/tokens.css");
const pageCss = ["site", "drawings", "home", "book", "people", "evolution", "project", "engine", "resume", "steps", "access", "reader"].map((name) => read(`assets/css/${name}.css`)).join("\n");
const allCss = `${tokensCss}\n${pageCss}`;
const blocks = customProperties(tokensCss);

const HIGH_CONTRAST = ':root[data-contrast="more"]';
const base = blocks.get(":root");
const highContrast = { ...base, ...blocks.get(HIGH_CONTRAST) };

const palette = (source, mode) =>
  Object.fromEntries(
    Object.entries(source)
      .filter(([name]) => name.startsWith(`--${mode}-`))
      .map(([name, value]) => [name.slice(4), oklchToSrgb(parseOklch(value))]),
  );

const MODES = [
  { name: "escuro", colors: palette(base, "d"), labelMinimum: 60 },
  { name: "claro", colors: palette(base, "l"), labelMinimum: 60 },
  { name: "escuro em alto contraste", colors: palette(highContrast, "d"), labelMinimum: 75 },
  { name: "claro em alto contraste", colors: palette(highContrast, "l"), labelMinimum: 75 },
];
const SURFACES = ["bg", "surface-1", "surface-2", "warm"];

const belowMinimum = (colors, role, minimum) =>
  SURFACES.map((surface) => [surface, apcaContrast(colors[role], colors[surface])])
    .filter(([, contrast]) => contrast < minimum)
    .map(([surface, contrast]) => `${role} sobre ${surface}: ${contrast.toFixed(1)}`);

for (const { name, colors, labelMinimum } of MODES) {
  const requirements = [
    ["título e número", "ink", 90],
    ["texto corrido", "ink-2", 75],
    ["rótulo", "ink-3", labelMinimum],
    ["texto dourado", "accent-text", 70],
  ];
  for (const [use, role, minimum] of requirements) {
    test(`${name}: ${use} (${role}) tem APCA Lc de ${minimum} ou mais em toda superfície`, () => {
      assert.deepEqual(belowMinimum(colors, role, minimum), []);
    });
  }

  test(`${name}: o texto do botão principal tem APCA Lc de 60 ou mais nas duas pontas do dourado`, () => {
    for (const fill of ["accent", "accent-pale"]) assert.ok(apcaContrast(colors["accent-ink"], colors[fill]) >= 60, fill);
  });
}

test("toda cor da paleta cabe no sRGB", () => {
  const outside = [base, blocks.get(HIGH_CONTRAST)]
    .flatMap(Object.entries)
    .filter(([name, value]) => /^--[dl]-/.test(name) && !isInSrgbGamut(parseOklch(value)));
  assert.deepEqual(outside, []);
});

test("toda cor da paleta existe no tema claro e no escuro", () => {
  assert.deepEqual(Object.keys(palette(base, "d")).sort(), Object.keys(palette(base, "l")).sort());
});

test("toda cor nasce em tokens.css", () => {
  assert.deepEqual(pageCss.match(/#[0-9a-f]{3,8}\b(?=[^{}]*;)|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/gi) ?? [], []);
  const named = /:[^;{}]*(?<![\w-])(?:white|black|red|green|blue|gray|grey|yellow|orange|purple|cyan|navy|silver)(?![\w-])[^;{}]*;/gi;
  assert.deepEqual(pageCss.match(named) ?? [], []);
});

test("toda variável usada no CSS foi definida", () => {
  const markup = DOCUMENTS.map((document) => document.html).join("\n");
  const names = (text, pattern) => new Set([...text.matchAll(pattern)].map((match) => match[1]));
  const defined = names(allCss, /(--[\w-]+)\s*:/g);
  const inline = names(markup, /[";]\s*(--[\w-]+)\s*:/g);
  const scripted = names(read("assets/js/card-glow.js"), /setProperty\("(--[\w-]+)"/g);
  const optional = names(pageCss, /var\(\s*(--[\w-]+)\s*,/g);
  const missing = [...names(allCss, /var\(\s*(--[\w-]+)/g)].filter((name) => ![defined, inline, scripted, optional].some((set) => set.has(name)));
  assert.deepEqual(missing, []);
});

test("toda variável lida pelos pintores foi definida", () => {
  const painted = [...read("assets/js/painter.js").matchAll(/read\("(--[\w-]+)"\)/g)].map(([, name]) => name);
  assert.ok(painted.length > 0);
  assert.deepEqual(painted.filter((name) => !(name in base)), []);
});

test("todo número da página usa algarismos de largura fixa, menos os de destaque", () => {
  assert.match(pageCss, /\n(?: {2})?body \{[^}]*font-variant-numeric:\s*tabular-nums/);
});

test("transição só anima transform e opacity", () => {
  const animated = [...pageCss.matchAll(/transition(?:-property)?\s*:\s*([^;]+);/g)].flatMap((match) =>
    match[1].split(/,(?![^(]*\))/).map((part) => part.trim().split(/\s+/)[0]),
  );
  assert.deepEqual(animated.filter((property) => !["transform", "opacity", "translate", "scale", "none"].includes(property)), []);
});

test("quadro de animação só mexe em transform e opacity", () => {
  const frames = [...pageCss.matchAll(/@keyframes [\w-]+ \{([\s\S]*?)\n\}/g)].flatMap((match) =>
    [...match[1].matchAll(/([\w-]+)\s*:/g)].map((property) => property[1]),
  );
  assert.deepEqual(frames.filter((property) => !["transform", "opacity"].includes(property)), []);
});
