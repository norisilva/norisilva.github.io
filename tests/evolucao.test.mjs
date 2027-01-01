import assert from "node:assert/strict";
import { test } from "node:test";
import en from "../content/en.mjs";
import { CYCLES, NORWRIGHT_SINCE } from "../content/evolution.mjs";
import { projects } from "../content/projects/index.mjs";
import pt from "../content/pt.mjs";
import { DOCUMENTS, PAGES, attributeValues, projectFile, read, visibleText } from "./helpers.mjs";

const [home] = PAGES;
const LANGUAGES = [["pt", pt], ["en", en]];
const agentsOf = (language, copy) => home[language].match(new RegExp(`<section\\b[^>]*\\sid="${copy.agents.id}"[\\s\\S]*?</section>`))[0];

for (const [language, copy] of LANGUAGES) {
  const section = agentsOf(language, copy);

  test(`a evolução vai do squad-engine ao Vic e do Vic ao Norwright em ${language}`, () => {
    const names = [...section.matchAll(/<h3>([^<]+)<\/h3>/g)].map((match) => match[1]);
    assert.deepEqual(names, ["squad-engine", "Vic Squad Builder", "Norwright", copy.agents.method.title]);
  });

  test(`cada etapa mostra desde quando existe em ${language}`, () => {
    const agents = projects.filter(({ area }) => area === "agents").map(({ since }) => since);
    const stages = [...section.matchAll(/<p class="phase-tag">[\s\S]*?<time datetime="([^"]+)"/g)].map((match) => match[1]);
    assert.deepEqual(stages, [...agents, NORWRIGHT_SINCE]);
    assert.deepEqual(stages, [...stages].sort());
  });

  test(`cada ciclo do método tem texto, data e commit em ${language}`, () => {
    assert.equal(copy.agents.method.cycles.length, CYCLES.length);
    const cycles = section.match(/<ol class="cycles">[\s\S]*?<\/ol>/)[0];
    assert.deepEqual(attributeValues(cycles, "datetime"), CYCLES.map(({ date }) => date));
    for (const { commit } of CYCLES) assert.ok(cycles.includes(`<code>${commit}</code>`), commit);
  });

  test(`o Norwright diz quantos projetos rodam nele e que o código é fechado em ${language}`, () => {
    const text = visibleText(section);
    assert.match(text, /8\+/);
    assert.ok(text.includes(copy.ui.closedSource));
  });
}

test("as datas se leem por extenso nas etapas e curtas nos ciclos, em cada idioma", () => {
  assert.match(visibleText(agentsOf("pt", pt)), /12 de agosto de 2026[\s\S]*12 ago 2026/);
  assert.match(visibleText(agentsOf("en", en)), /August 12, 2026[\s\S]*Aug 12, 2026/);
});

test("os ciclos vêm em ordem, com data real e commit de doze dígitos", () => {
  const dates = CYCLES.map(({ date }) => date);
  assert.deepEqual(dates, [...dates].sort());
  for (const { date, commit } of CYCLES) {
    assert.match(date, /^2026-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{12}$/);
  }
});

test("a história de cada projeto começa no dia em que a etapa dele nasceu", () => {
  for (const { slug, since, history } of projects.filter(({ area }) => area === "agents")) assert.equal(history[0].date, since, slug);
});

test("as páginas do squad-engine e do Vic contam a mesma evolução", () => {
  for (const language of ["pt", "en"]) {
    assert.match(visibleText(read(projectFile(language, "squad-engine"))), /Ultimate Apex[^.]*Vic Squad Builder/);
    assert.match(visibleText(read(projectFile(language, "vic-squad-builder"))), /squad-engine[^.]*Norwright/);
  }
});

test("o convite diz Dar uma olhada no fonte, e o nome antigo não aparece em página nenhuma", () => {
  assert.deepEqual([pt.ui.lookAtSource, en.ui.lookAtSource], ["Dar uma olhada no fonte", "Take a look at the source"]);
  for (const { name, html } of DOCUMENTS) assert.doesNotMatch(visibleText(html), /com curadoria|curated access/i, name);
});
