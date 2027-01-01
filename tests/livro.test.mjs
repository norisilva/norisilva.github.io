import assert from "node:assert/strict";
import { test } from "node:test";
import en from "../content/en.mjs";
import { EXTERNAL } from "../content/links.mjs";
import pt from "../content/pt.mjs";
import { PAGES, attributeValues, visibleText } from "./helpers.mjs";

const [home] = PAGES;
const sectionOf = (html, id) => html.match(new RegExp(`<section\\b[^>]*\\sid="${id}"[\\s\\S]*?</section>`))?.[0] ?? "";

for (const [language, copy] of [["pt", pt], ["en", en]]) {
  const section = sectionOf(home[language], copy.book.id);

  test(`o livro leva ao site e ao código em ${language}`, () => {
    const links = attributeValues(section, "href");
    for (const url of [EXTERNAL.book, EXTERNAL.bookCode]) assert.ok(links.includes(url), url);
  });

  test(`a capa do livro leva ao site dele e tem nome para quem não a vê em ${language}`, () => {
    const cover = section.match(/<a class="book-cover"[\s\S]*?<\/a>/)[0];
    assert.deepEqual(attributeValues(cover, "href"), [EXTERNAL.book]);
    assert.match(attributeValues(cover, "alt")[0], /Building Blocks com IA/);
  });

  test(`o topo apresenta o livro em ${language}`, () => {
    const opening = sectionOf(home[language], copy.hero.id);
    assert.ok(attributeValues(opening, "href").includes(`#${copy.book.id}`));
    assert.ok(visibleText(opening).includes(copy.hero.seeBook));
  });

  test(`a seção do livro não traz preço nem data de lançamento em ${language}`, () => {
    assert.doesNotMatch(visibleText(section), /R\$|US\$|\b20\d{2}\b|lançamento|em breve|launch|coming soon/i);
  });
}

test("a página em inglês avisa que o livro é em português", () => {
  assert.match(visibleText(sectionOf(home.en, en.book.id)), /in Portuguese/);
});
