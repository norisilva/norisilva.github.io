import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { tokensOf } from "../assets/js/reader-paint.js";
import { CONVERSATION } from "../content/partnership.mjs";
import { EVOLUTIONARY_ARCHITECTURE, REPOSITORIES } from "../content/repositories.mjs";
import { ACCESS_PAGE, DOCUMENTS, READER_PAGE, attributeValues, read, visibleText } from "./helpers.mjs";

const STEPS = ["repository", "affinity", "unfit", "reason", "person", "inbox", "review", "sent"];
const REASONS = ["short", "personal", "invalid", "unfit", "expired", "failed", "off", "interaction"];

const stepOf = (html, name) => html.split(/(?=<(?:div|form) class="step")/).find((step) => step.includes(`data-step="${name}"`));
const metaOf = (html, name) => html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`))?.[1];

for (const language of ["pt", "en"]) {
  const html = ACCESS_PAGE[language];
  const repository = REPOSITORIES[EVOLUTIONARY_ARCHITECTURE][language];

  test(`o pedido começa pelo repositório e o resto fica escondido em ${language}`, () => {
    assert.deepEqual(attributeValues(html, "data-step"), STEPS);
    for (const name of STEPS) assert.equal(/^<[^>]*\shidden/.test(stepOf(html, name)), name !== "repository", name);
    for (const name of STEPS) assert.match(stepOf(html, name), /<h2 [^>]*tabindex="-1"/, name);
  });

  test(`sem JavaScript, o pedido mostra repositório e tecnologias e diz do que precisa em ${language}`, () => {
    const text = visibleText(stepOf(html, "repository"));
    for (const expected of [repository.name, repository.finds, ...repository.technologies]) assert.ok(text.includes(expected), expected);
    assert.match(html, /<p class="without-script">[^<]*JavaScript/);
  });

  test(`as opções da página são as que o serviço conhece em ${language}`, () => {
    const affinity = stepOf(html, "affinity");
    const offered = [...affinity.matchAll(/<input type="radio" name="([^"]+)" value="([^"]+)" required>/g)].map(([, name, value]) => `${name}=${value}`);
    assert.deepEqual(offered, REPOSITORIES[EVOLUTIONARY_ARCHITECTURE].pt.questions.flatMap(({ id, options }) => Object.keys(options).map((option) => `${id}=${option}`)));
    assert.equal(attributeValues(html, "data-item")[0], EVOLUTIONARY_ARCHITECTURE);
  });

  test(`toda recusa do pedido tem um texto em ${language}`, () => {
    for (const reason of REASONS) assert.ok(attributeValues(html, `data-${reason}`)[0]?.length > 10, reason);
  });

  test(`o leitor é uma casca sem código, só fala com o serviço e não diz de onde veio em ${language}`, () => {
    const reader = READER_PAGE[language];
    const policy = reader.match(/http-equiv="Content-Security-Policy" content="([^"]*)"/)[1];
    assert.match(policy, /^default-src 'none'/);
    assert.ok(policy.includes(`connect-src ${CONVERSATION.endpoint};`));
    assert.doesNotMatch(policy, /unsafe|\*/);
    assert.equal(metaOf(reader, "referrer"), "no-referrer");
    assert.doesNotMatch(reader, /\.java|package |class="line"/);
    for (const [, body] of reader.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
      assert.ok(policy.includes(`'sha256-${createHash("sha256").update(body).digest("base64")}'`), body.slice(0, 40));
    }
  });
}

test("o pedido e o leitor ficam fora dos buscadores, do mapa do site, do menu e da busca", () => {
  const paths = ["/acesso/", "/en/access/", "/leitor/", "/en/reader/"];
  for (const page of [ACCESS_PAGE, READER_PAGE]) for (const language of ["pt", "en"]) assert.equal(metaOf(page[language], "robots"), "noindex", page.name);
  const places = [read("sitemap.xml"), ...DOCUMENTS.flatMap(({ html }) => [html.match(/<header class="site-header">[\s\S]*?<\/header>/)[0], html.match(/<dialog[\s\S]*?<\/dialog>/)[0]])];
  for (const path of paths) for (const place of places) assert.ok(!place.includes(`${path}"`) && !place.includes(`${path}<`), path);
});

test("o conteúdo público traz só a pergunta e as opções, sem dizer qual resposta combina", () => {
  for (const repository of Object.values(REPOSITORIES)) {
    for (const { questions } of Object.values(repository)) {
      for (const question of questions) {
        assert.deepEqual(Object.keys(question).sort(), ["id", "options", "title"]);
        for (const option of Object.values(question.options)) assert.equal(typeof option, "string");
      }
    }
  }
});

const painted = (line, language) => tokensOf(line, language).filter(([kind]) => kind).map(([kind, text]) => `${kind}:${text}`);

test("o realce marca só comentário, aspas, anotação e palavra reservada, sem perder texto", () => {
  assert.deepEqual(painted('static final ArchRule regra = a("..dominio..") // nota "x"', "java"), ["keyword:static", "keyword:final", 'quote:"..dominio.."', 'comment:// nota "x"']);
  assert.deepEqual(painted("    @ArchTest", "java"), ["mark:@ArchTest"]);
  assert.deepEqual(painted(" * @return classe", "java"), ["comment: * @return classe"]);
  assert.deepEqual(painted("import http from 'k6/http';", "js"), ["keyword:import", "keyword:from", "quote:'k6/http'"]);
  assert.deepEqual(painted('cd "$(dirname "$0")/.." # volta', "sh").at(-1), "comment:# volta");
  assert.deepEqual(painted('"${1:?a}" "${2:-b#c}"', "sh"), ['quote:"${1:?a}"', 'quote:"${2:-b#c}"']);
  assert.deepEqual(painted("# ADR-001: a classe `final`", "md"), []);
  for (const line of ['a "aspas abertas', "const url = `${BASE}/x`;", "<b>&</b>", ""]) assert.equal(tokensOf(line, "js").map(([, text]) => text).join(""), line);
});
