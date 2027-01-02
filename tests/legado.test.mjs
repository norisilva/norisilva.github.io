import assert from "node:assert/strict";
import { test } from "node:test";
import en from "../content/en.mjs";
import { EXTERNAL } from "../content/links.mjs";
import pt from "../content/pt.mjs";
import { PAGES, attributeValues, visibleText } from "./helpers.mjs";

const [home] = PAGES;
const INSPIRATIONS = 3;
const FRUITS = 5;

for (const [language, copy] of [["pt", pt], ["en", en]]) {
  const { roots, person } = copy.people;
  const scene = home[language].match(/<div class="roots">[\s\S]*?<\/div>/)?.[0] ?? "";
  const drawings = scene.match(/<svg\b[\s\S]*?<\/svg>/g) ?? [];

  test(`o legado vem antes da pessoa em ${language}`, () => {
    const places = [roots.title, person.title].map((title) => home[language].indexOf(`<h3 class="subhead">${title}</h3>`));
    assert.ok(places[0] > 0 && places[0] < places[1]);
  });

  test(`o desenho largo e o estreito dizem exatamente os mesmos rótulos em ${language}`, () => {
    const labels = [...roots.inspirations, ...roots.fruits, roots.vault, ...roots.steps];
    assert.equal(drawings.length, 2);
    for (const drawing of drawings) {
      const shown = [...drawing.matchAll(/<text\b[^>]*>([^<]+)<\/text>/g)].map((match) => match[1]);
      assert.deepEqual(shown.sort(), [...labels].sort());
    }
  });

  test(`três inspirações viram cinco frutos, e o cofre é só um deles em ${language}`, () => {
    assert.equal(roots.inspirations.length, INSPIRATIONS);
    assert.equal(roots.fruits.length + 1, FRUITS);
    for (const drawing of drawings) assert.equal(drawing.match(/<path id="[\w-]+-fruit-\d"/g).length, FRUITS);
  });

  test(`cada etapa é lida antes do que ela reúne em ${language}`, () => {
    const order = [roots.steps[0], ...roots.inspirations, roots.steps[1], roots.steps[2], ...roots.fruits, roots.vault];
    assert.ok(drawings.length > 0);
    for (const drawing of drawings) assert.deepEqual([...drawing.matchAll(/<text\b[^>]*>([^<]+)<\/text>/g)].map((match) => match[1]), order);
  });

  test(`o cofre leva ao programa oficial e tem nome completo em ${language}`, () => {
    assert.ok(drawings.length > 0);
    for (const drawing of drawings) {
      assert.deepEqual(attributeValues(drawing, "href").filter((href) => href.startsWith("https:")), [EXTERNAL.arcticVault]);
      assert.match(drawing.match(/<a\b[^>]*>/)[0], /aria-label="[^"]*Arctic Code Vault[^"]*"/);
      assert.match(drawing, /^<svg\b[^>]*role="group"[^>]*aria-label="[^"]+"/);
    }
  });

  test(`o cofre não é vendido como prêmio nem seleção em ${language}`, () => {
    const words = [visibleText(scene), ...attributeValues(scene, "aria-label")].join(" ");
    assert.match(words, /Arctic Code Vault/);
    assert.doesNotMatch(words, /prêmio|selecionad|escolhid|award|selected|chosen/i);
  });
}
