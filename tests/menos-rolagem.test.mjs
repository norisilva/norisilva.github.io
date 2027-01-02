import assert from "node:assert/strict";
import { test } from "node:test";
import en from "../content/en.mjs";
import { GIANTS } from "../content/giants.mjs";
import pt from "../content/pt.mjs";
import { PAGES, RESUME, attributeValues, read, visibleText } from "./helpers.mjs";

const [home] = PAGES;
const LANGUAGES = [["pt", pt], ["en", en]];
const LEFT_OUT = ["Richard Stallman", "Eric Raymond", "Hans Reiser"];

const sectionOf = (html, { id }) => html.match(new RegExp(`<section\\b[^>]*\\sid="${id}"[\\s\\S]*?</section>`))[0];
const tagsWith = (html, attribute) => html.match(new RegExp(`<\\w+\\b[^>]*\\s${attribute}(?![\\w-])[^>]*>`, "g")) ?? [];
const valueOf = (tag, name) => attributeValues(tag, name)[0];

for (const [language, copy] of LANGUAGES) {
  const html = home[language];
  const method = sectionOf(html, copy.method);
  const pace = sectionOf(html, copy.pace);
  const content = sectionOf(html, copy.content);
  const people = sectionOf(html, copy.people);

  test(`observabilidade e IA entram em Como eu trabalho sem perder o endereço em ${language}`, () => {
    const item = method.match(new RegExp(`<li\\b[^>]*\\sid="${copy.insight.id}"[^>]*>`))?.[0];
    assert.ok(item);
    assert.match(item, /\sdata-alt="/);
    for (const { title } of [copy.insight.observability, copy.insight.ai]) assert.ok(visibleText(method).includes(title), title);
  });

  test(`cada aba comanda um painel que existe, e só a primeira começa aberta, em ${language}`, () => {
    for (const [section, total] of [[pace, 3], [content, 2]]) {
      const tabs = tagsWith(section, 'role="tab"');
      const panels = tagsWith(section, 'role="tabpanel"');
      assert.equal(tabs.length, total);
      assert.deepEqual(tabs.map((tab) => valueOf(tab, "aria-controls")), panels.map((panel) => valueOf(panel, "id")));
      assert.deepEqual(panels.map((panel) => valueOf(panel, "aria-labelledby")), tabs.map((tab) => valueOf(tab, "id")));
      assert.deepEqual(tabs.map((tab) => valueOf(tab, "aria-selected")), tabs.map((_, index) => String(index === 0)));
      assert.deepEqual(panels.map((panel) => /\sdata-current\b/.test(panel)), panels.map((_, index) => index === 0));
    }
  });

  test(`as abas escondidas podem ser achadas na busca em ${language}`, () => {
    const hidden = [pace, content].flatMap((section) => tagsWith(section, 'role="tab"').slice(1));
    assert.ok(hidden.every((tab) => valueOf(tab, "data-find") === copy.palette.groups.section));
  });

  test(`sem JavaScript, cada painel mostra o próprio título em ${language}`, () => {
    for (const { title } of [copy.content.talks, copy.content.stack]) assert.ok(content.includes(`<h3 class="without-script">${title}</h3>`), title);
    assert.ok(visibleText(pace).includes(copy.pace.research.title));
    assert.ok(visibleText(pace).includes(copy.pace.earlier.erps.title));
  });

  test(`os botões dos trilhos dizem o que fazem em ${language}`, () => {
    for (const section of [method, content]) {
      const labels = tagsWith(section, "data-slide").map((button) => valueOf(button, "aria-label"));
      assert.equal(labels.length, 2);
      assert.ok(labels[0].startsWith(copy.ui.previous) && labels[1].startsWith(copy.ui.next), labels.join());
    }
  });

  test(`os ciclos do método ficam recolhidos, com título à vista, em ${language}`, () => {
    const drawer = sectionOf(html, copy.agents).match(/<details\b[\s\S]*?<\/details>/)[0];
    assert.ok(drawer.match(/<summary>[\s\S]*?<\/summary>/)[0].includes(copy.agents.method.title));
    assert.match(drawer, /<ol class="cycles">/);
  });

  test(`a inspiração vem da família, dos mestres e da ciência em ${language}`, () => {
    const roots = visibleText(people.match(/<div class="roots">[\s\S]*?<h3 class="subhead">[\s\S]*?<h3/)[0]);
    assert.match(roots, { pt: /gigantes[\s\S]*Família[\s\S]*Mestres[\s\S]*Ciência/, en: /giants[\s\S]*Family[\s\S]*Mentors[\s\S]*Science/ }[language]);
    assert.doesNotMatch(roots, /irmão|brother/i);
  });

  test(`os gigantes passam ao fundo sem atrapalhar o leitor de tela em ${language}`, () => {
    const [backdrop] = people.match(/<div class="giants" aria-hidden="true">[\s\S]*?<\/div>/);
    for (const { name } of GIANTS.flat()) assert.ok(backdrop.includes(`>${name}<`), name);
  });
}

test("a lista de gigantes não repete ninguém e deixa os polêmicos de fora", () => {
  const names = GIANTS.flat().map(({ name }) => name);
  assert.equal(new Set(names).size, names.length);
  assert.deepEqual(LEFT_OUT.filter((name) => names.includes(name)), []);
  assert.deepEqual([...new Set(GIANTS.flat().map(({ field }) => field))].sort(), ["science", "software"]);
});

test("a passagem dos gigantes respeita quem prefere menos movimento", () => {
  const css = read("assets/css/people.css");
  const moving = css.slice(css.indexOf("@media (prefers-reduced-motion: no-preference)"));
  assert.match(moving, /:root:not\(\[data-motion="reduced"\]\) \.giant \{[^}]*animation:/);
  assert.equal(css.match(/animation:/g).length, 1);
});

test("o currículo e o site dizem a mesma coisa sobre liderança", () => {
  const { summary } = pt.people.values.at(-1);
  assert.equal(summary, "Gente que cresce e faz crescer.");
  assert.ok(visibleText(RESUME.html).includes("gente que cresce e faz crescer."));
  assert.ok(!visibleText(RESUME.html).includes("ensinar a próxima"));
});
