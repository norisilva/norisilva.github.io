import assert from "node:assert/strict";
import { test } from "node:test";
import { phoneFrom } from "../assets/js/phone.js";
import { EXTERNAL } from "../content/links.mjs";
import pt from "../content/pt.mjs";
import resume from "../content/resume.mjs";
import { DOCUMENTS, RESUME, attributeValues, read, visibleText } from "./helpers.mjs";

const { html } = RESUME;
const text = visibleText(html);
const css = read("assets/css/resume.css");

test("nenhuma página, o mapa do site nem o robots.txt levam ao currículo", () => {
  const public_ = [...DOCUMENTS.map((document) => document.html), read("sitemap.xml"), read("robots.txt")];
  assert.ok(public_.every((source) => !source.toLowerCase().includes("curriculo")));
  assert.match(html, /<meta name="robots" content="noindex">/);
});

test("o telefone não está no código: só aparece quando vem no link", () => {
  assert.doesNotMatch(html, /tel:|\d{4,5}-\d{4}|\d{10,}/);
  assert.match(html, /<li data-phone hidden><\/li>/);
});

test("o telefone do link só é aceito com país, DDD e número", () => {
  assert.deepEqual(phoneFrom("#tel=5511900001234"), { href: "tel:+5511900001234", text: "+55 11 90000-1234" });
  assert.deepEqual(phoneFrom("#tel=551130001234"), { href: "tel:+551130001234", text: "+55 11 3000-1234" });
  for (const hash of ["", "#", "#tel=", "#tel=123", "#tel=55119000012345", "#tel=<b>5511900001234", "#outro=5511900001234"]) assert.equal(phoneFrom(hash), null, hash);
});

test("o texto começa por nome, cargo e contato, e segue a ordem de leitura", () => {
  const landmarks = ["Nori Silva", pt.career.roles[0].role, "norisilva.github.io", "Residência em Belo Horizonte e Uberlândia, MG", "20+", "Trajetória", "Pesquisa e produtos próprios", "Formação", "Como eu lidero", "Tecnologias", "Certificações", "Livro, ensino e comunidade"];
  const positions = landmarks.map((landmark) => text.indexOf(landmark));
  assert.ok(!positions.includes(-1), landmarks[positions.indexOf(-1)]);
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
});

test("a trajetória é a mesma do site, na mesma ordem", () => {
  const places = pt.career.roles.map(({ company }) => text.indexOf(company, text.indexOf("Trajetória")));
  assert.deepEqual(places, [...places].sort((a, b) => a - b));
  for (const { period, role } of pt.career.roles) assert.ok(text.includes(period) && text.includes(role), role);
});

test("o currículo não tem foto, e o que é pessoal fica só no site", () => {
  assert.doesNotMatch(html, /<(?:img|picture|video)\b/);
  assert.doesNotMatch(text, /pai de|casado|distonia|13 anos|preencher/i);
});

test("os endereços aparecem por extenso, para quem lê no papel", () => {
  for (const address of ["norisilva.github.io", "buildingblocksbook.online", "linkedin.com/in/norisilva", "github.com/norisilva"]) {
    assert.ok(text.includes(address), address);
    assert.ok(attributeValues(html, "href").some((href) => href.startsWith(`https://${address}`) || href.startsWith(`https://www.${address}`)), address);
  }
});

test("o e-mail aparece por extenso, para quem imprime", () => {
  const address = EXTERNAL.email.replace("mailto:", "");
  assert.match(html, new RegExp(`<a href="${EXTERNAL.email}">${address}</a>`));
});

test("os produtos seguem a ordem em que um evoluiu do outro", () => {
  const places = ["squad-engine:", "Vic Squad Builder:", "Norwright:"].map((name) => text.indexOf(name));
  assert.ok(!places.includes(-1));
  assert.deepEqual(places, [...places].sort((a, b) => a - b));
});

test("todo desenho é decorativo", () => {
  const drawings = html.match(/<svg\b[^>]*>/g);
  assert.ok(drawings.length > 0);
  assert.deepEqual(drawings.filter((drawing) => !drawing.includes('aria-hidden="true"')), []);
});

test("as cores não dependem do tema, que o navegador troca para claro ao imprimir", () => {
  const themed = [...read("assets/css/tokens.css").matchAll(/(--[\w-]+):\s*light-dark\(/g)].map((match) => match[1]);
  const fixed = [...css.matchAll(/(--[\w-]+): var\(--d-[\w-]+\);/g)].map((match) => match[1]);
  assert.ok(themed.length > 0);
  assert.deepEqual(themed.filter((name) => css.includes(`var(${name})`) && !fixed.includes(name)), []);
});

test("o PDF sai em A4 com o visual, e a versão para papel tira os desenhos", () => {
  assert.match(css, /@page \{\s*size: A4;\s*margin: 0;/);
  assert.match(css, /print-color-adjust: exact/);
  assert.match(css, /:root\[data-paper="plain"\] \.drawing[^{]*\{\s*display: none/);
  assert.match(css.slice(css.lastIndexOf("@media print {")), /\bbody \{\s*background: none/);
  assert.deepEqual(attributeValues(html, "data-print"), ["plain", "visual"]);
});

test("toda linha de tecnologias do currículo termina com o sinal de mais, que nunca fica sozinho na linha", () => {
  const { items } = resume.strengths.find(({ title }) => title === "Tecnologias");
  for (const { name, summary } of items) assert.match(summary, / \+$/, name);
  assert.equal(html.match(/\u00a0\+<\/li>/g)?.length, items.length);
});
