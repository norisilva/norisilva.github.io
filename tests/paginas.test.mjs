import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { renderSite } from "../build/pages.mjs";
import { DOCUMENTS, EVERY_PAGE, ROOT, attributeValues, read, visibleText } from "./helpers.mjs";

const INLINE = "span|a|strong|em|b|i|abbr|kbd|time|dt|dd|li|td|th|button|label|small|code";

test("as páginas no disco são as que o gerador escreve", () => {
  for (const { file, text } of renderSite(new URL("../", import.meta.url))) {
    assert.ok(existsSync(`${ROOT}/${file}`), `${file} não existe`);
    assert.equal(read(file), text, `${file} está desatualizado, rode npm run build`);
  }
});

test("nenhuma página abandonada fica no disco", () => {
  const generated = new Set(renderSite(new URL("../", import.meta.url)).map(({ file }) => file));
  const onDisk = ["projetos", "en", "acesso", "leitor", "copia"].flatMap((folder) =>
    readdirSync(`${ROOT}/${folder}`, { recursive: true })
      .filter((file) => file.endsWith(".html"))
      .map((file) => `${folder}/${file.replaceAll("\\", "/")}`));
  assert.ok(onDisk.length > 0);
  assert.deepEqual(onDisk.filter((file) => !generated.has(file)), []);
});

for (const { name, html } of EVERY_PAGE) {
  test(`${name}: um título principal e nenhum nível pulado`, () => {
    const levels = [...html.matchAll(/<h([1-6])\b/g)].map((match) => Number(match[1]));
    assert.equal(levels.filter((level) => level === 1).length, 1);
    levels.reduce((previous, level) => {
      assert.ok(level <= previous + 1, `h${previous} seguido de h${level}`);
      return level;
    }, 0);
  });

  test(`${name}: toda imagem tem texto alternativo e tamanho declarado`, () => {
    const images = html.match(/<img\b[^>]*>/g) ?? [];
    assert.equal(images.length > 0, DOCUMENTS.some((document) => document.html === html));
    for (const image of images) for (const pattern of [/\salt="[^"]*"/, /\swidth="\d+"/, /\sheight="\d+"/]) assert.match(image, pattern);
  });

  test(`${name}: o nome acessível de um controle contém o texto que ele mostra`, () => {
    for (const [, , , label, content] of html.matchAll(/<(button|a)\b([^>]*\saria-label="([^"]*)"[^>]*)>([\s\S]*?)<\/\1>/g)) {
      const shown = visibleText(content.replace(/<svg\b[\s\S]*?<\/svg>/g, " "));
      assert.ok(label.toLowerCase().includes(shown.toLowerCase()), `"${label}" não contém "${shown}"`);
    }
  });

  test(`${name}: nenhum texto colado entre elementos vizinhos`, () => {
    assert.deepEqual(html.match(new RegExp(`</(?:${INLINE})><(?:${INLINE})[\\s>]`, "g")) ?? [], []);
  });

  test(`${name}: nenhum valor vazio escapa para o texto`, () => {
    assert.doesNotMatch(visibleText(html), /undefined|null|NaN|\[object/);
  });

  test(`${name}: todo id é único e toda referência encontra o seu`, () => {
    const ids = attributeValues(html, "id");
    assert.equal(new Set(ids).size, ids.length);
    const targets = ["popovertarget", "aria-controls", "aria-labelledby", "for"].flatMap((attribute) => attributeValues(html, attribute));
    const anchors = attributeValues(html, "href").filter((href) => href.startsWith("#")).map((href) => href.slice(1));
    assert.deepEqual([...targets, ...anchors].filter((id) => !ids.includes(id)), []);
  });
}

test("toda ligação entre páginas chega a uma página e a uma seção que existem", () => {
  const files = new Map(renderSite(new URL("../", import.meta.url)).map(({ file, text }) => [`/${file.replace("index.html", "")}`, text]));
  for (const { name, html } of EVERY_PAGE) {
    for (const href of attributeValues(html, "href").filter((value) => value.startsWith("/") && !value.startsWith("/assets/"))) {
      const [path, id] = href.split("#");
      assert.ok(files.has(path), `${name}: ${href}`);
      if (id) assert.ok(attributeValues(files.get(path), "id").includes(id), `${name}: ${href}`);
    }
  }
});
