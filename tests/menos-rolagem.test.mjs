import assert from "node:assert/strict";
import { test } from "node:test";
import en from "../content/en.mjs";
import pt from "../content/pt.mjs";
import { PAGES, RESUME, attributeValues, visibleText } from "./helpers.mjs";

const [home] = PAGES;
const LANGUAGES = [["pt", pt], ["en", en]];

const sectionOf = (html, { id }) => html.match(new RegExp(`<section\\b[^>]*\\sid="${id}"[\\s\\S]*?</section>`))[0];
const tagsWith = (html, attribute) => html.match(new RegExp(`<\\w+\\b[^>]*\\s${attribute}(?![\\w-])[^>]*>`, "g")) ?? [];
const valueOf = (tag, name) => attributeValues(tag, name)[0];

for (const [language, copy] of LANGUAGES) {
  const html = home[language];
  const method = sectionOf(html, copy.method);
  const pace = sectionOf(html, copy.pace);
  const content = sectionOf(html, copy.content);

  test(`observabilidade e IA entram em Como eu trabalho sem perder o endereço em ${language}`, () => {
    const item = method.match(new RegExp(`<li\\b[^>]*\\sid="${copy.insight.id}"[^>]*>`))?.[0];
    assert.ok(item);
    for (const { title } of [copy.insight.observability, copy.insight.ai]) assert.ok(visibleText(method).includes(title), title);
  });

  test(`o método tem quatro cartões em ${language}`, () => assert.equal(method.match(/<li class="card figure-card"/g).length, 4));

  test(`cada aba comanda um painel que existe, e só a primeira começa aberta, em ${language}`, () => {
    const tabs = tagsWith(pace, 'role="tab"');
    const panels = tagsWith(pace, 'role="tabpanel"');
    assert.equal(tabs.length, 2);
    assert.deepEqual(tabs.map((tab) => valueOf(tab, "aria-controls")), panels.map((panel) => valueOf(panel, "id")));
    assert.deepEqual(panels.map((panel) => valueOf(panel, "aria-labelledby")), tabs.map((tab) => valueOf(tab, "id")));
    assert.deepEqual(tabs.map((tab) => valueOf(tab, "aria-selected")), tabs.map((_, index) => String(index === 0)));
    assert.deepEqual(panels.map((panel) => /\sdata-current\b/.test(panel)), panels.map((_, index) => index === 0));
  });

  test(`a aba escondida pode ser achada na busca em ${language}`, () => {
    const hidden = tagsWith(pace, 'role="tab"').slice(1);
    assert.equal(hidden.length, 1);
    assert.ok(hidden.every((tab) => valueOf(tab, "data-find") === copy.palette.groups.section));
  });

  test(`cada painel traz o próprio título para quando as abas não existem em ${language}`, () => {
    for (const { title } of [copy.pace.corporate, copy.pace.research]) assert.ok(visibleText(pace).includes(title), title);
  });

  test(`as palestras e os artigos aparecem direto, sem abas, em ${language}`, () => {
    assert.deepEqual(tagsWith(content, 'role="tab"'), []);
    for (const { name } of copy.content.items) assert.ok(visibleText(content).includes(name), name);
  });

  test(`os botões dos trilhos dizem o que fazem em ${language}`, () => {
    const labels = tagsWith(method, "data-slide").map((button) => valueOf(button, "aria-label"));
    assert.equal(labels.length, 2);
    assert.ok(labels[0].startsWith(copy.ui.previous) && labels[1].startsWith(copy.ui.next), labels.join());
  });

  test(`os ciclos do método ficam recolhidos, com título à vista, em ${language}`, () => {
    const drawer = sectionOf(html, copy.agents).match(/<details\b[\s\S]*?<\/details>/)[0];
    assert.ok(drawer.match(/<summary>[\s\S]*?<\/summary>/)[0].includes(copy.agents.method.title));
    assert.match(drawer, /<ol class="cycles">/);
  });

}

test("o currículo e o site dizem a mesma coisa sobre liderança", () => {
  const { summary } = pt.people.values.at(-1);
  assert.equal(summary, "Gente que cresce e faz crescer.");
  assert.ok(visibleText(RESUME.html).includes("gente que cresce e faz crescer."));
  assert.ok(!visibleText(RESUME.html).includes("ensinar a próxima"));
});
