import assert from "node:assert/strict";
import { test } from "node:test";
import { ENGINE } from "../content/engine.mjs";
import { attributeValues, projectFile, read, visibleText } from "./helpers.mjs";

const PAIR = ["ultimate-apex", ENGINE.slug];
const COMMUNITY_SITE = "https://norisilva.github.io/open-apex-ai/";

const TEXTS = {
  pt: {
    root: "/projetos/",
    soon: "Em breve",
    access: "/acesso/#openapex",
    open: /edição comunitária/i,
    closed: /código fechado/,
    technologies: "Tecnologias",
    formula: `${ENGINE.name} + Add-ons de automobilismo = Drive Engine`,
    addOnInUse: "add-on da Fórmula 1",
    cycle: {
      "ultimate-apex": "a pessoa corre, o Kalmetra grava, o Drive Engine analisa e aprende",
      kalmetra: "as sessões gravadas alimentam o Drive Engine, que analisa e aprende com elas",
      [ENGINE.slug]: "aprende com as sessões que o Kalmetra grava",
    },
  },
  en: {
    root: "/en/projects/",
    soon: "Coming soon",
    access: "/en/access/#openapex",
    open: /community edition/i,
    closed: /closed source/,
    technologies: "Technologies",
    formula: `${ENGINE.name} + Motorsport add-ons = Drive Engine`,
    addOnInUse: "Formula 1 add-on",
    cycle: {
      "ultimate-apex": "the person races, Kalmetra records, Drive Engine analyzes and learns",
      kalmetra: "the recorded sessions feed Drive Engine, which analyzes and learns from them",
      [ENGINE.slug]: "learns from the sessions Kalmetra records",
    },
  },
};

const pageOf = (language, slug) => read(projectFile(language, slug));
const partsOf = (language, slug) => pageOf(language, slug).match(/<article class="card part">[\s\S]*?<\/article>/g) ?? [];
const assemblyOf = (language, slug) => pageOf(language, slug).match(/<div class="card assembly">[\s\S]*?<\/section>/)[0];
const openingOf = (html) => html.match(/<section class="hero[\s\S]*?<\/section>/)[0];

for (const [language, texts] of Object.entries(TEXTS)) {
  test(`cada edição tem a própria licença, tecnologia e endereço em ${language}`, () => {
    const editions = partsOf(language, "ultimate-apex");
    assert.equal(editions.length, 2);
    const [community, complete] = editions;

    assert.match(visibleText(community), /OpenApex.*Tkinter/);
    assert.match(visibleText(community), texts.open);
    assert.doesNotMatch(visibleText(community), /React|Qt Quick|ZeroMQ/);
    assert.deepEqual(attributeValues(community, "href"), [COMMUNITY_SITE, texts.access]);

    assert.match(visibleText(complete), /Ultimate Apex.*Qt Quick.*React/);
    assert.match(visibleText(complete), texts.closed);
    assert.doesNotMatch(visibleText(complete), /Tkinter/);
    assert.ok(visibleText(complete).includes(texts.soon));
    assert.deepEqual(attributeValues(complete, "href"), []);
  });

  test(`a edição comunitária não promete som em ${language}`, () => {
    const [community] = partsOf(language, "ultimate-apex");
    assert.doesNotMatch(visibleText(community), /\bson(s|or|oro)|\bsom\b|voz|bipe|áudio|sound|voice|beep|audio/i);
  });

  test(`a abertura diz que o botão leva ao OpenApex em ${language}`, () => {
    const opening = openingOf(pageOf(language, "ultimate-apex"));
    const [, label] = opening.match(new RegExp(`href="${COMMUNITY_SITE}">([^<]+)<`));
    assert.match(label, /OpenApex/);
  });

  test(`a lista de tecnologias de cada edição tem nome em ${language}`, () => {
    for (const edition of partsOf(language, "ultimate-apex")) {
      assert.ok(edition.includes(`<ul class="chips" aria-label="${texts.technologies}">`));
    }
  });

  test(`o Ultimate Apex explica o Drive Engine e o add-on que usa em ${language}`, () => {
    const assembly = assemblyOf(language, "ultimate-apex");
    const [formula] = assembly.match(/<p class="formula">[\s\S]*?<\/p>/);
    assert.equal(visibleText(formula), texts.formula);
    assert.doesNotMatch(formula, /aria-hidden/);
    assert.ok(visibleText(assembly).includes(texts.addOnInUse));
  });

  test(`as duas páginas levam uma à outra em ${language}`, () => {
    for (const [slug, neighbor] of [PAIR, [...PAIR].reverse()]) {
      const text = pageOf(language, slug).replace(/<section class="section others"[\s\S]*?<\/section>/, "");
      assert.ok(attributeValues(text, "href").includes(`${texts.root}${neighbor}/`), slug);
    }
  });

  test(`o Ultimate Apex, o Kalmetra e o Drive Engine contam o mesmo ciclo em ${language}`, () => {
    for (const [slug, sentence] of Object.entries(texts.cycle)) assert.ok(visibleText(pageOf(language, slug)).includes(sentence), slug);
    assert.doesNotMatch(visibleText(pageOf(language, "ultimate-apex")), /giggles|base aberta|open (telemetry )?base/i);
  });

  test(`as duas páginas não expõem estado interno em ${language}`, () => {
    for (const slug of PAIR) {
      assert.doesNotMatch(visibleText(pageOf(language, slug)), /em (integração|construção|andamento|desenvolvimento)|planejad|in (progress|development)|under construction|planned/i, slug);
    }
  });
}

test("a seção das partes vem entre a abertura e a história", () => {
  const sections = attributeValues(pageOf("pt", "ultimate-apex").match(/<section\b[^>]*>/g).join(" "), "id");
  assert.deepEqual(sections.slice(0, 3), ["partes", "historia", "por-dentro"]);
});
