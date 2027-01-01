import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { SITE } from "../content/links.mjs";
import { ENGINE } from "../content/engine.mjs";
import { ACCESS_PAGE, COPY_PAGE, DOCUMENTS, PAGES, READER_PAGE, ROOT, attributeValues, externalLinks, numbers, read, shape } from "./helpers.mjs";

const SWAPS_SIDES = new Set(["data-switch-language", "aria-current"]);
const SAME_VALUE = new Set(["data-action", "data-pref", "data-way", "data-delivery", "name", "value", "role", "style"]);

function wiring(html) {
  const body = html.slice(html.indexOf("<body"));
  return [...body.matchAll(/<[a-z][a-z0-9]*\b([^>]*)>/g)].map(([, attributes]) =>
    [...attributes.matchAll(/\s([a-z][a-z-]*)(?:="([^"]*)")?/g)]
      .filter(([, name]) => !SWAPS_SIDES.has(name))
      .filter(([, name]) => /^(data-|aria-|popover)/.test(name) || SAME_VALUE.has(name))
      .map(([, name, value]) => (SAME_VALUE.has(name) ? `${name}=${value}` : name))
      .join(" "),
  );
}

const inEnglish = (href) => (href === ENGINE.sites.pt ? ENGINE.sites.en : href);

for (const { name, pt, en } of [...PAGES, ACCESS_PAGE, READER_PAGE, COPY_PAGE]) {
  test(`${name}: os dois idiomas têm a mesma estrutura`, () => assert.deepEqual(shape(en), shape(pt)));
  test(`${name}: os dois idiomas mostram os mesmos números`, () => assert.deepEqual(numbers(en), numbers(pt)));
  test(`${name}: os dois idiomas apontam para os mesmos endereços externos`, () => assert.deepEqual(externalLinks(en), externalLinks(pt).map(inEnglish)));
  test(`${name}: os dois idiomas ligam os mesmos elementos aos scripts`, () => assert.deepEqual(wiring(en), wiring(pt)));
}

for (const { name, pt, en } of [...PAGES, ACCESS_PAGE, COPY_PAGE]) {
  test(`${name}: cada idioma declara a página equivalente no outro`, () => {
    const alternates = (html) => [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(([, language, href]) => [language, href]);
    const canonical = (html) => html.match(/<link rel="canonical" href="([^"]+)"/)[1];
    assert.deepEqual(alternates(pt), alternates(en));
    assert.deepEqual(Object.fromEntries(alternates(pt)), { "pt-BR": canonical(pt), en: canonical(en), "x-default": canonical(pt) });
    assert.ok(canonical(pt).startsWith(SITE));
    assert.match(pt, /<html lang="pt-BR"/);
    assert.match(en, /<html lang="en"/);
  });
}

test("cada seção do início aponta para a seção equivalente no outro idioma", () => {
  const sections = (html) => [...html.matchAll(/<section\b[^>]*\sid="([^"]+)"[^>]*\sdata-alt="([^"]+)"/g)].map(([, id, alternate]) => [id, alternate]);
  const [home] = PAGES;
  assert.ok(sections(home.pt).length >= 10);
  assert.deepEqual(sections(home.en), sections(home.pt).map(([id, alternate]) => [alternate, id]));
});

test("todo data-action tem uma ação em main.js", () => {
  const actions = read("assets/js/main.js").match(/const actions = \{([\s\S]*?)\n\};/)[1];
  const known = new Set([...actions.matchAll(/^  "([\w-]+)":/gm)].map((match) => match[1]));
  for (const { name, html } of DOCUMENTS) assert.deepEqual(attributeValues(html, "data-action").filter((action) => !known.has(action)), [], name);
});

test("todo seletor de dado que o JavaScript usa existe na marcação", () => {
  const sourcesIn = (folder) => readdirSync(`${ROOT}/${folder}`, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => readFileSync(`${entry.parentPath}/${entry.name}`, "utf8")).join("\n");
  const views = sourcesIn("build/views");
  const selected = [...sourcesIn("assets/js").matchAll(/\[(data-[\w-]+)/g)].map((match) => match[1]);
  assert.ok(selected.length > 0);
  assert.deepEqual(selected.filter((name) => !new RegExp(`[\\s"]${name}(?![\\w-])`).test(views)), []);
});
