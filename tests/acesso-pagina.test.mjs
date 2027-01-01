import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { languageName, quotedLines, tokensOf } from "../assets/js/reader-paint.js";
import { CONVERSATION } from "../content/partnership.mjs";
import { REPOSITORIES } from "../content/repositories.mjs";
import { ACCESS_PAGE, COPY_PAGE, DOCUMENTS, READER_PAGE, attributeValues, read, visibleText } from "./helpers.mjs";

const ITEMS = Object.keys(REPOSITORIES);
const each = (name) => ITEMS.map((item) => `${name}/${item}`);
const OPEN_STEPS = ["choice", ...each("repository")];
const STEPS = [...OPEN_STEPS, ...each("affinity"), "unfit", "reason", "plan", "person", "inbox", "review", "opened", "sent"];
const REASONS = ["short", "personal", "invalid", "unfit", "expired", "failed", "off", "interaction", "vague", "closed"];

const stepOf = (html, name) => html.split(/(?=<(?:div|form) class="step")/).find((step) => step.includes(`data-step="${name}"`));
const metaOf = (html, name) => html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`))?.[1];

for (const language of ["pt", "en"]) {
  const html = ACCESS_PAGE[language];

  test(`sem JavaScript, a escolha e os repositórios aparecem, e o resto fica escondido em ${language}`, () => {
    assert.deepEqual(attributeValues(html, "data-step"), STEPS);
    for (const name of STEPS) assert.equal(/^<[^>]*\shidden/.test(stepOf(html, name)), !OPEN_STEPS.includes(name), name);
    for (const name of STEPS) assert.match(stepOf(html, name), /<h2 [^>]*tabindex="-1"/, name);
    assert.match(html, /<p class="without-script">[^<]*JavaScript/);
  });

  test(`a página diz que o acesso é rápido, para estudo, e que vale também para quem usa agentes em ${language}`, () => {
    const lede = visibleText(html.match(/<p class="lede">[\s\S]*?<\/p>/)[0]);
    for (const expected of { pt: ["rápido", "estudar", "agentes de IA"], en: ["quick", "study", "AI agents"] }[language]) assert.ok(lede.toLowerCase().includes(expected.toLowerCase()), expected);
  });

  for (const item of ITEMS) {
    const repository = REPOSITORIES[item][language];

    test(`${item} tem escolha, tecnologias, perguntas e base em ${language}`, () => {
      assert.ok(attributeValues(stepOf(html, "choice"), "href").includes(`#${item}`));
      const presentation = stepOf(html, `repository/${item}`);
      assert.ok(attributeValues(presentation, "id").includes(item));
      for (const expected of [repository.name, repository.finds, ...repository.technologies]) assert.ok(visibleText(presentation).includes(visibleText(expected)), expected);
      const offered = [...stepOf(html, `affinity/${item}`).matchAll(/<input type="radio" name="([^"]+)" value="([^"]+)" required>/g)].map(([, name, value]) => `${name}=${value}`);
      assert.deepEqual(offered, REPOSITORIES[item].pt.questions.flatMap(({ id, options }) => Object.keys(options).map((option) => `${id}=${option}`)));
      assert.ok(html.includes(`<span data-base="${item}" hidden>${repository.base}</span>`));
    });
  }

  test(`cada repositório oferece ler ou usar, o que já tem instalação pública só oferece ler, e o plano mostra a licença e avisa do registro em ${language}`, () => {
    for (const item of ITEMS) assert.deepEqual(attributeValues(stepOf(html, `repository/${item}`), "data-go"), REPOSITORIES[item].pt.install ? ["affinity"] : ["affinity", "plan"], item);
    const plan = stepOf(html, "plan");
    assert.ok(attributeValues(plan, "href").includes("https://www.apache.org/licenses/LICENSE-2.0"));
    assert.match(visibleText(plan), { pt: /registrada, sem prazo, com seu nome, empresa e e-.?mail/, en: /registered, with no end date, with your name, company and email/ }[language]);
  });

  test(`só o Kalmetra mostra como instalar na hora, sem pedido, em ${language}`, () => {
    const withInstall = ITEMS.filter((item) => stepOf(html, `repository/${item}`).includes("pip install"));
    assert.deepEqual(withInstall, ["kalmetra"]);
    const presentation = stepOf(html, "repository/kalmetra");
    assert.ok(presentation.includes("<code>pip install kalmetra</code>"));
    assert.match(visibleText(presentation), { pt: /Não precisa pedir/, en: /No request needed/ }[language]);
  });

  test(`a página da cópia traz os três estados, com os dados em branco, em ${language}`, () => {
    const copy = COPY_PAGE[language];
    assert.deepEqual(attributeValues(copy, "data-step"), ["record", "ended", "failed"]);
    for (const place of ["holder", "version", "issued", "signature"]) assert.match(copy, new RegExp(`data-${place}></`), place);
    assert.match(copy, /<p class="without-script">[^<]*JavaScript/);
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

test("o pedido, o leitor e a cópia ficam fora dos buscadores, do mapa do site, do menu e da busca", () => {
  const paths = ["/acesso/", "/en/access/", "/leitor/", "/en/reader/", "/copia/", "/en/copy/"];
  for (const page of [ACCESS_PAGE, READER_PAGE, COPY_PAGE]) for (const language of ["pt", "en"]) assert.equal(metaOf(page[language], "robots"), "noindex", page.name);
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

test("cada repositório tem três perguntas, iguais nos dois idiomas, e a última é sobre o uso", () => {
  const shapeOf = ({ questions }) => questions.map(({ id, options }) => [id, Object.keys(options)]);
  for (const [item, { pt, en }] of Object.entries(REPOSITORIES)) {
    assert.deepEqual(shapeOf(pt), shapeOf(en), item);
    assert.deepEqual([pt.questions.length, pt.questions[2].id], [3, "use"], item);
    for (const question of pt.questions) assert.equal(Object.keys(question.options).length, 3, `${item} ${question.id}`);
    assert.ok(pt.questions.every(({ id }) => !["name", "company", "email", "reason", "agreed"].includes(id)), item);
  }
});

test("o realce marca só comentário, aspas, anotação e palavra reservada, sem perder texto", () => {
  assert.deepEqual(painted('static final ArchRule regra = a("..dominio..") // nota "x"', "java"), ["keyword:static", "keyword:final", 'quote:"..dominio.."', 'comment:// nota "x"']);
  assert.deepEqual(painted("    @ArchTest", "java"), ["mark:@ArchTest"]);
  assert.deepEqual(painted(" * @return classe", "java"), ["comment: * @return classe"]);
  assert.deepEqual(painted("import http from 'k6/http';", "js"), ["keyword:import", "keyword:from", "quote:'k6/http'"]);
  assert.deepEqual(painted('cd "$(dirname "$0")/.." # volta', "sh").at(-1), "comment:# volta");
  assert.deepEqual(painted('"${1:?a}" "${2:-b#c}"', "sh"), ['quote:"${1:?a}"', 'quote:"${2:-b#c}"']);
  assert.deepEqual(painted("# ADR-001: a classe `final`", "md"), []);
  assert.deepEqual(painted("def passo(valor: str) -> None:  # nota", "py"), ["keyword:def", "keyword:None", "comment:# nota"]);
  assert.deepEqual(painted("@dataclass(frozen=True)", "py"), ["mark:@dataclass", "keyword:True"]);
  assert.deepEqual(painted("export interface Evento { nome: string }", "ts"), ["keyword:export", "keyword:interface", "keyword:string"]);
  assert.deepEqual(painted('  Quando o pedido "a" chega', "feature"), ["keyword:Quando", 'quote:"a"']);
  assert.deepEqual(painted("  @contrato", "feature"), ["mark:@contrato"]);
  for (const line of ['a "aspas abertas', "const url = `${BASE}/x`;", "<b>&</b>", ""]) assert.equal(tokensOf(line, "js").map(([, text]) => text).join(""), line);
});

test("o texto entre aspas triplas do Python é comentário do começo ao fim", () => {
  const lines = ['"""Regras do pacote.', "for each item in the list", '"""', "import os", 'def passo():', '    """Uma linha."""', "    return None"];
  assert.deepEqual(quotedLines(lines, "py"), [true, true, true, false, false, true, false]);
  assert.deepEqual(quotedLines(['String texto = """', "class"], "java"), [false, false]);
});

test("toda extensão que o leitor recebe tem nome", () => {
  const names = ["a.java", "a.js", "a.sh", "a.md", "a.py", "a.ts", "a.feature"].map(languageName);
  assert.deepEqual(names, ["Java", "JavaScript", "Shell", "Markdown", "Python", "TypeScript", "Gherkin"]);
});
