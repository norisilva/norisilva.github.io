import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { projects } from "../content/projects/index.mjs";
import { GOOGLE_VERIFICATION, SITE } from "../content/links.mjs";
import talk from "../content/talk.mjs";
import { DOCUMENTS, PAGES, ROOT, read } from "./helpers.mjs";

const TITLE = { shortest: 40, longest: 65 };
const DESCRIPTION = { shortest: 110, longest: 160 };
const SMALLEST_ICON = 48;

const first = (html, pattern) => html.match(pattern)?.[1] ?? "";
const titleOf = (html) => first(html, /<title>([^<]*)<\/title>/);
const metaOf = (html, name) => first(html, new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`));
const canonicalOf = (html) => first(html, /<link rel="canonical" href="([^"]*)"/);
const graphOf = (html) => JSON.parse(first(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/))["@graph"];
const nodeOf = (html, type) => graphOf(html).find((node) => node["@type"] === type);
const within = (text, { shortest, longest }) => text.length >= shortest && text.length <= longest;
const fileAt = (url) => `${ROOT}${url.replace(SITE, "")}`;
const alternatesOf = (markup) => [...markup.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(([, language, url]) => [language, url]);

function idsOf(value, key = "") {
  if (key === "@id") return [value];
  return value && typeof value === "object" ? Object.entries(value).flatMap(([name, child]) => idsOf(child, name)) : [];
}

function videoSeconds(path) {
  const bytes = readFileSync(`${ROOT}${path}`);
  const header = bytes.indexOf("mvhd") + 4;
  assert.equal(bytes[header], 0);
  return bytes.readUInt32BE(header + 16) / bytes.readUInt32BE(header + 12);
}

function pngSize(path) {
  const bytes = readFileSync(`${ROOT}${path}`);
  assert.equal(bytes.toString("latin1", 1, 4), "PNG");
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

for (const { name, html } of DOCUMENTS) {
  test(`${name}: título e descrição dizem o que a página é e cabem no resultado da busca`, () => {
    assert.ok(within(titleOf(html), TITLE), `título com ${titleOf(html).length}: ${titleOf(html)}`);
    assert.match(titleOf(html), /Nori Silva/);
    assert.ok(within(metaOf(html, "description"), DESCRIPTION), `descrição com ${metaOf(html, "description").length}`);
  });

  test(`${name}: a prévia compartilhada repete o título e libera a imagem grande`, () => {
    assert.equal(metaOf(html, "og:title"), titleOf(html));
    assert.equal(metaOf(html, "og:description"), metaOf(html, "description"));
    assert.equal(metaOf(html, "robots"), "max-image-preview:large");
    assert.ok(existsSync(fileAt(metaOf(html, "og:image"))));
  });

  test(`${name}: todo arquivo citado nos dados estruturados existe`, () => {
    const files = JSON.stringify(graphOf(html)).match(new RegExp(`${SITE}/assets/[^"]+`, "g")) ?? [];
    assert.deepEqual(files.filter((url) => !existsSync(fileAt(url))), []);
  });
}

test("nenhuma página repete título, descrição ou texto da imagem de outra", () => {
  for (const pick of [titleOf, (html) => metaOf(html, "description"), (html) => metaOf(html, "og:image:alt")]) {
    const values = DOCUMENTS.map(({ html }) => pick(html));
    assert.equal(new Set(values).size, values.length);
  }
});

const [home, ...projectPages] = PAGES;

for (const language of ["pt", "en"]) {
  test(`o início se apresenta como a página de uma pessoa em ${language}`, () => {
    const profile = nodeOf(home[language], "ProfilePage");
    const { mainEntity } = profile;
    assert.equal(profile.url, canonicalOf(home[language]));
    assert.equal(profile.inLanguage, first(home[language], /<html lang="([^"]+)"/));
    assert.deepEqual([mainEntity["@type"], mainEntity.name], ["Person", "Nori Silva"]);
    for (const field of ["description", "image", "jobTitle", "knowsAbout", "sameAs"]) assert.ok(mainEntity[field]?.length > 0, field);
    assert.deepEqual([nodeOf(home[language], "WebSite").name, nodeOf(home[language], "WebSite").url], ["Nori Silva", `${SITE}/`]);
  });

  test(`o vídeo é descrito para os buscadores em ${language}`, () => {
    const video = nodeOf(home[language], "VideoObject");
    for (const field of ["name", "description", "thumbnailUrl", "contentUrl"]) assert.ok(video[field], field);
    assert.equal(video.duration, `PT${talk.seconds}S`);
    assert.match(video.uploadDate, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/);
  });

  test(`cada projeto aponta para o autor e para o início em ${language}`, () => {
    for (const { [language]: html } of projectPages) {
      const trail = nodeOf(html, "BreadcrumbList").itemListElement;
      assert.deepEqual(trail.map(({ position }) => position), [1, 2]);
      assert.deepEqual(trail.map(({ item }) => item), [canonicalOf(home[language]), canonicalOf(html)]);
      assert.equal(nodeOf(html, "CreativeWork").author["@id"], nodeOf(home[language], "ProfilePage").mainEntity["@id"]);
    }
  });
}

test("o título de busca de cada projeto explica o nome", () => {
  for (const project of projects) for (const language of ["pt", "en"]) assert.match(project[language].search.title, /: \S+ \S+/, `${project.slug} ${language}`);
});

test("a duração declarada é a do vídeo, nos dois temas", () => {
  for (const path of Object.values(talk.video)) assert.equal(Math.round(videoSeconds(path)), talk.seconds, path);
});

test("todo id citado nos dados estruturados é de uma pessoa ou de um site descrito no início", () => {
  const described = [nodeOf(home.pt, "WebSite")["@id"], nodeOf(home.pt, "ProfilePage").mainEntity["@id"]];
  for (const { name, html } of DOCUMENTS) assert.deepEqual(idsOf(graphOf(html)).filter((id) => !described.includes(id)), [], name);
});

test("o ícone existe em PNG para os buscadores e para a tela inicial do celular", () => {
  const links = Object.fromEntries([...home.pt.matchAll(/<link rel="(icon|apple-touch-icon)" href="([^"]+\.png)"/g)].map(([, rel, href]) => [rel, href]));
  const [width, height] = pngSize(links.icon);
  assert.equal(width, height);
  assert.equal(width % SMALLEST_ICON, 0);
  assert.match(home.pt, new RegExp(`href="${links.icon}" type="image/png" sizes="${width}x${height}"`));
  assert.deepEqual(pngSize(links["apple-touch-icon"]), [180, 180]);
});

test("o início prova ao Google Search Console de quem é o site", () => {
  assert.match(GOOGLE_VERIFICATION, /^[\w-]{43}$/);
  assert.equal(metaOf(home.pt, "google-site-verification"), GOOGLE_VERIFICATION);
});

test("o mapa do site traz toda página com os dois idiomas e o padrão", () => {
  const entries = read("sitemap.xml").split("<url>").slice(1);
  const listed = Object.fromEntries(entries.map((entry) => [first(entry, /<loc>([^<]+)/), alternatesOf(entry)]));
  assert.deepEqual(listed, Object.fromEntries(DOCUMENTS.map(({ html }) => [canonicalOf(html), alternatesOf(html)])));
  assert.deepEqual(alternatesOf(home.pt), [["pt-BR", `${SITE}/`], ["en", `${SITE}/en/`], ["x-default", `${SITE}/`]]);
  assert.match(read("robots.txt"), new RegExp(`Sitemap: ${SITE}/sitemap.xml`));
});
