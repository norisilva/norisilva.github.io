import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import en from "../content/en.mjs";
import { ENGINE } from "../content/engine.mjs";
import { EXTERNAL } from "../content/links.mjs";
import { projects } from "../content/projects/index.mjs";
import pt from "../content/pt.mjs";
import { REPOSITORIES } from "../content/repositories.mjs";
import { DOCUMENTS, EVERY_PAGE, HOME, PAGES, attributeValues, externalLinks, projectFile, read, visibleText } from "./helpers.mjs";

const PUBLISHED_LINKS = JSON.parse(read("tests/fixtures/enderecos-publicados.json"));
const PROTECTED_NAMES = new Set(JSON.parse(read("tests/fixtures/nomes-protegidos.json")));
const PORTUGUESE_SECTIONS = ["inicio", "trajetoria", "livro", "pessoas", "entrega", "metodo", "observabilidade", "agentes", "comunidade", "acessibilidade", "projetos", "conteudo", "parceria"];
const PHONE = /(?:\+55|wa\.me|whatsapp\.com|\(?\b34\)?[\s-]?9\d{4}[\s-]?\d{4})/i;
const EMAIL = /mailto:|&#(?:64|x40);|[\w.+-]+@[\w-]+\.[a-z]{2,}/i;
const SERVED_TEXT = ["sitemap.xml", "robots.txt", ...["js", "css"].flatMap((folder) => readdirSync(new URL(`../assets/${folder}`, import.meta.url)).map((file) => `assets/${folder}/${file}`))];
const FORMER_ENGINE_NAMES = /agnostic-decision-engine|Agnostic Decision Engine/;
const home = PAGES[0];

const sectionsOf = (html) => html.match(/<section\b[\s\S]*?<\/section>/g);

const fingerprint = (name) => createHash("sha256").update(name).digest("hex");

function protectedNamesIn(text) {
  const words = text.toLowerCase().match(/\p{L}+/gu);
  const expressions = new Set(words.flatMap((word, index) => [word, `${word} ${words[index + 1]}`]));
  return [...expressions].filter((expression) => PROTECTED_NAMES.has(fingerprint(expression)));
}

test("todo endereço da versão publicada continua no início", () => {
  for (const language of ["pt", "en"]) {
    const current = new Set(externalLinks(home[language]));
    assert.deepEqual(PUBLISHED_LINKS.filter((link) => !current.has(link)), []);
  }
});

for (const { name, html } of DOCUMENTS) {
  test(`${name}: nenhum e-mail exposto`, () => assert.doesNotMatch(html, EMAIL));
}

test("nenhum e-mail nos scripts, nos estilos, no mapa do site nem no robots.txt", () => {
  assert.deepEqual(SERVED_TEXT.filter((file) => EMAIL.test(read(file))), []);
});

test("a carreira vem antes dos projetos", () => {
  const order = [...home.pt.matchAll(/<section\b[^>]*\sid="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(order, PORTUGUESE_SECTIONS);
});

test("o motor de decisão aparece em uma só seção do início", () => {
  for (const language of ["pt", "en"]) assert.equal(sectionsOf(home[language]).filter((section) => section.includes(ENGINE.name)).length, 1);
});

test("os nomes antigos do motor saíram do site e do mapa", () => {
  const files = [...EVERY_PAGE.map(({ file }) => file), "sitemap.xml"];
  assert.deepEqual(files.filter((file) => FORMER_ENGINE_NAMES.test(read(file))), []);
});

for (const { name, html } of EVERY_PAGE) {
  const text = visibleText(html);

  test(`${name}: nenhum telefone na página`, () => assert.doesNotMatch(html, PHONE));

  test(`${name}: nenhum texto de quem procura emprego`, () => {
    assert.doesNotMatch(text, /vamos conversar|quero ouvir|disponível para|let's talk|open to work|hire me/i);
  });

  test(`${name}: nenhum nome protegido`, () => assert.deepEqual(protectedNamesIn(html), []));

  test(`${name}: nenhum travessão no texto`, () => assert.doesNotMatch(text, /[—–]/));
}

const valuesIn = (content) =>
  Object.entries(content).flatMap(([name, value]) => {
    if (name === "value") return [value];
    return value !== null && typeof value === "object" ? valuesIn(value) : [];
  });

for (const [language, content] of [["português", pt], ["inglês", en]]) {
  test(`toda quantidade da carreira leva o sinal de mais em ${language}`, () => {
    const values = [...valuesIn(content.hero), ...valuesIn(content.pace)];
    assert.ok(values.length > 10);
    assert.deepEqual(values.filter((value) => !/^\d+\+$/.test(value)), []);
  });
}

test("todo projeto aparece no início e na busca", () => {
  for (const { slug } of projects) {
    for (const [language, root] of [["pt", "/projetos/"], ["en", "/en/projects/"]]) {
      const links = attributeValues(home[language], "href").filter((href) => href === `${root}${slug}/`);
      assert.equal(links.length, 2, `${slug} em ${language}`);
    }
  }
});

test("toda seção do início pode ser achada na busca", () => {
  for (const language of ["pt", "en"]) {
    const [opening, ...sections] = attributeValues(home[language].match(/<section\b[^>]*>/g).join(" "), "id");
    const commands = home[language].match(/<template>[\s\S]*<\/template>/)[0];
    assert.ok(opening);
    assert.deepEqual(sections.filter((id) => !commands.includes(`#${id}"`)), []);
  }
});

test("os bancos de dados corporativos não aparecem em porcentagem", () => {
  for (const [language, id] of [["pt", "entrega"], ["en", "delivery"]]) {
    const pace = sectionsOf(home[language]).find((section) => section.includes(`id="${id}"`));
    assert.doesNotMatch(visibleText(pace), /%/);
  }
});

test("a abertura de cada projeto leva ao site dele", () => {
  for (const project of projects) {
    for (const [language, soon] of [["pt", "Em breve"], ["en", "Coming soon"]]) {
      const main = read(projectFile(language, project.slug)).match(/<main\b[\s\S]*<\/main>/)[0];
      const opening = main.slice(0, main.indexOf("</section>"));
      const site = project[language].site ?? project.site;
      assert.ok(!opening.includes(soon), `${project.slug} em ${language}`);
      assert.ok(opening.includes(`href="${site}"`), `${project.slug} em ${language}`);
    }
  }
});

test("a história de cada projeto está em ordem e cada entrega tem texto nos dois idiomas", () => {
  for (const { slug, history } of projects) {
    const dates = history.filter(({ planned }) => !planned).map(({ date }) => date);
    assert.ok(dates.every((date) => /^\d{4}-\d{2}-\d{2}$/.test(date)), slug);
    assert.deepEqual(dates, [...dates].sort(), slug);
    assert.ok(history.slice(dates.length).every(({ planned }) => planned), slug);
    for (const { pt, en } of history) assert.deepEqual(Object.keys(en), Object.keys(pt), slug);
  }
});

test("nenhum projeto tem mais entregas do que o CSS sabe mostrar", () => {
  const shownByCss = read("assets/css/project.css").match(/\[data-delivery="\d+"\]/g).length;
  for (const { slug, history } of projects) assert.ok(history.length <= shownByCss, slug);
});

test("cada circuito do motor mantém os números publicados", () => {
  const expected = [
    ["Interlagos", "4294", "7116", "327", "7"],
    ["Monza", "5798", "8082", "330", "8"],
    ["Mônaco", "3337", "7301", "303", "15"],
    ["Spa", "7007", "10502", "333", "11"],
    ["Suzuka", "5809", "8996", "328", "13"],
  ];
  const html = read(projectFile("pt", ENGINE.slug));
  const rows = [...html.matchAll(/<th scope="row"[^>]*>([^<]+)<\/th>([\s\S]*?)<\/tr>/g)].map(([, name, cells]) => [
    name,
    ...[...cells.matchAll(/<td>([^<]+)<\/td>/g)].map((cell) => cell[1].replace(/\D/g, "")),
  ]);
  assert.deepEqual(rows, expected);
});

test("toda lista de tecnologias termina com o sinal de mais, sem deixar o sinal sozinho na linha", () => {
  for (const { content } of [pt, en]) for (const { name, summary } of content.stack.items) assert.match(summary, / \+$/, name);
  for (const language of ["pt", "en"]) assert.equal(read(HOME[language]).match(/\u00a0\+<\/dd>/g).length, pt.content.stack.items.length);
});

test("a ciência estudada por ele tem linha própria e aparece no título da lista", () => {
  const expected = [
    [pt, "Tecnologias e ciência", "Física e astronomia", ["Relatividade restrita e geral", "cosmologia", "aeronáutica", "mecânica quântica"]],
    [en, "Technology and science", "Physics and astronomy", ["Special and general relativity", "cosmology", "aeronautics", "quantum mechanics"]],
  ];
  for (const [{ content }, title, name, subjects] of expected) {
    const { summary } = content.stack.items.find((item) => item.name === name) ?? { summary: "" };
    assert.equal(content.stack.title, title);
    assert.deepEqual(subjects.filter((subject) => !summary.includes(subject)), []);
    assert.doesNotMatch(summary, /UFSC/);
  }
});

test("a linha de dados é a mesma nas duas línguas e traz os bancos e fluxos do dia a dia", () => {
  const dataOf = ({ content }, name) => content.stack.items.find((item) => item.name === name).summary;
  const missing = ["PostgreSQL", "Aurora", "DynamoDB", "Kinesis", "Athena"].filter((item) => !dataOf(pt, "Dados").includes(item));
  assert.deepEqual(missing, []);
  assert.equal(dataOf(en, "Data"), dataOf(pt, "Dados"));
});

test("os artigos vêm em ordem: a série no blog do Bradesco, os do LinkedIn e o Medium", () => {
  const { strategyDiagnosis, strategyTurn, resilience, dataWithCqrs, medium } = EXTERNAL;
  const expected = [strategyDiagnosis, strategyTurn, resilience, dataWithCqrs, medium];
  assert.ok(expected.every(Boolean));
  for (const { content } of [pt, en]) {
    const urls = content.talks.items.map(({ url }) => url);
    const start = urls.indexOf(strategyDiagnosis);
    assert.deepEqual(urls.slice(start, start + expected.length), expected);
  }
});

const accessLinks = (html, { accessPath }) =>
  [...html.matchAll(/<a class="more" href="([^"]+)">([\s\S]*?)<\/a>/g)]
    .filter(([, href]) => href.startsWith(accessPath))
    .map(([, href, label]) => [href.slice(accessPath.length + 1), visibleText(label)]);

test("todo repositório com acesso leva ao próprio fonte, e só o Norwright mostra o selo de código fechado", () => {
  const { openapex, ...shownAtHome } = REPOSITORIES;
  assert.ok(openapex);
  const talks = { pt: "Arquitetura como Código", en: "Architecture as Code" };
  for (const [language, copy] of [["pt", pt], ["en", en]]) {
    const links = accessLinks(home[language], copy);
    assert.deepEqual([...new Set(links.map(([item]) => item))].sort(), Object.keys(shownAtHome).sort(), language);
    assert.equal(home[language].match(/<span class="badge">/g).length, 1, language);
    assert.ok(links.every(([, label]) => !label.includes("Norwright")), language);
    const names = [...Object.values(shownAtHome).map((repository) => repository[language].name), talks[language]];
    assert.deepEqual(links.map(([, label]) => label).sort(), names.map((name) => `${copy.ui.lookAtSource} ${name} →`).sort(), language);
    assert.doesNotMatch(home[language], /role="tooltip"/);
  }
});

test("a página do projeto leva ao pedido, menos no DRY Engine, e na do Ultimate Apex só o OpenApex tem pedido", () => {
  const offered = projects.filter(({ repository }) => repository).map(({ slug }) => slug);
  assert.deepEqual(offered.sort(), ["kalmetra", "squad-engine", "vic-squad-builder"]);
  const expected = { "ultimate-apex": ["openapex"] };
  for (const { slug, repository } of projects) {
    for (const copy of [pt, en]) {
      const html = read(`${copy.projectsRoot.slice(1)}${slug}/index.html`);
      assert.deepEqual(accessLinks(html, copy).map(([item]) => item), expected[slug] ?? (repository ? [repository] : []), slug);
    }
  }
});

test("no GitHub, as páginas só levam ao perfil e ao código do livro", () => {
  const allowed = [EXTERNAL.github, EXTERNAL.bookCode];
  for (const { name, html } of EVERY_PAGE) {
    const links = attributeValues(html, "href").filter((href) => href.startsWith(EXTERNAL.github));
    for (const link of links) assert.ok(allowed.includes(link), `${link} em ${name}`);
  }
});

test("nenhum projeto fechado é apresentado como aberto", () => {
  const claims = /(?:motor|projeto|código) aberto|(?:plataforma|edição|telemetria) aberta|open (?:engine|project|platform|edition|telemetry|code)/i;
  for (const { name, html } of EVERY_PAGE) assert.doesNotMatch(html, claims, name);
  assert.doesNotMatch(JSON.stringify(projects), /open[ -]source/i);
});

test("nenhuma página manda para a lista de repositórios do GitHub", () => {
  for (const { name, html } of EVERY_PAGE) assert.ok(!externalLinks(html).some((link) => link.includes("tab=repositories")), name);
});
