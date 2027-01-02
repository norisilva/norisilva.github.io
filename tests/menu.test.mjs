import assert from "node:assert/strict";
import { test } from "node:test";
import en from "../content/en.mjs";
import pt from "../content/pt.mjs";
import { DOCUMENTS, PAGES, attributeValues, visibleText } from "./helpers.mjs";

const [home] = PAGES;
const LANGUAGES = [["pt", pt], ["en", en]];
const targetsOf = (html) => attributeValues(html, "href").map((href) => href.split("#")[1]);
const menuOf = (html, { ui }) => html.match(new RegExp(`<nav\\b[^>]*\\sid="${ui.menuId}"[\\s\\S]*?</nav>`))[0];
const barOf = (html) => html.match(/<nav class="site-nav"[\s\S]*?<\/nav>/)[0];

for (const [language, copy] of LANGUAGES) {
  const html = home[language];

  test(`o menu leva a todas as seções da página inicial em ${language}`, () => {
    const sections = [...html.matchAll(/<section\b[^>]*\sid="([^"]+)"/g)].map(([, id]) => id).filter((id) => id !== copy.hero.id).concat(copy.insight.id);
    assert.match(menuOf(html, copy), /^<nav\b[^>]*\spopover\b/);
    assert.deepEqual(targetsOf(menuOf(html, copy)).sort(), sections.sort());
  });

  test(`a barra do topo mostra carreira, livro, times, projetos e colaboração em ${language}`, () => {
    const expected = ["career", "book", "agents", "projects", "partnership"].map((name) => copy[name].id);
    assert.deepEqual(targetsOf(barOf(html)), expected);
  });

  test(`cada grupo do menu tem título ligado à lista dele em ${language}`, () => {
    const menu = menuOf(html, copy);
    const titles = [...menu.matchAll(/<p class="menu-title" id="([^"]+)">/g)].map(([, id]) => id);
    assert.equal(titles.length, 3);
    assert.deepEqual(attributeValues(menu, "aria-labelledby"), titles);
  });

  test(`o menu também abre a ergonomia, que some da barra em tela estreita, em ${language}`, () => {
    const menu = menuOf(html, copy);
    assert.deepEqual(attributeValues(menu, "popovertarget"), [copy.ui.ergonomicsId]);
    assert.ok(visibleText(menu).includes(copy.ui.ergonomicsLabel));
  });

  test(`o botão do menu funciona sem JavaScript em ${language}`, () => {
    const button = html.match(new RegExp(`<button\\b[^>]*popovertarget="${copy.ui.menuId}"[^>]*>`))[0];
    assert.equal(attributeValues(button, "aria-label")[0], copy.ui.menu);
    assert.doesNotMatch(button, /needs-js/);
  });
}

test("toda página do site tem o menu", () => {
  for (const { name, html } of DOCUMENTS) assert.match(html, /<nav\b[^>]*class="panel menu"/, name);
});
