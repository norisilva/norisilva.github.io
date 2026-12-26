import assert from "node:assert/strict";
import { test } from "node:test";
import { BRAND_PATHS } from "../build/drawings/brand.mjs";
import { DOCUMENTS, read, visibleText } from "./helpers.mjs";

const brandOf = (html) => html.match(/<a class="brand"[\s\S]*?<\/a>/)[0];

for (const { name, html } of DOCUMENTS) {
  test(`${name}: a logo acompanha o nome no topo sem mudar o nome lido`, () => {
    const brand = brandOf(html);
    assert.match(brand, /<svg class="mark" viewBox="[\d ]+" aria-hidden="true">/);
    assert.equal(visibleText(brand).trim(), "Nori Silva");
    for (const path of [BRAND_PATHS.origin, BRAND_PATHS.way, ...BRAND_PATHS.threads]) assert.ok(brand.includes(path), path);
  });
}

test("o ícone da aba é o mesmo desenho da logo", () => {
  const icon = read("assets/favicon.svg");
  for (const path of [BRAND_PATHS.origin, BRAND_PATHS.way]) assert.ok(icon.includes(path), path);
  assert.equal(icon.match(/<path\b/g).length, 3);
});
