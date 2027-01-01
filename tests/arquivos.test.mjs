import assert from "node:assert/strict";
import { existsSync, readdirSync, statSync } from "node:fs";
import { test } from "node:test";
import { EVERY_PAGE, ROOT, attributeValues, gzipSize, read } from "./helpers.mjs";

const KB = 1024;
const SITE_PREFIX = "https://norisilva.github.io";
const OWN_CODE = ["assets/css", "assets/js", "build", "content", "cloudflare", "google", "tools", "tests"];

const filesIn = (folder) =>
  readdirSync(`${ROOT}/${folder}`, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath.replaceAll("\\", "/")}/${entry.name}`.split(`/${folder}/`).pop())
    .map((path) => `${folder}/${path}`);

const assets = filesIn("assets");
const codeOf = (extension) => assets.filter((file) => file.endsWith(extension)).map(read).join("\n");
const css = codeOf(".css");
const scripts = codeOf(".js");
const pages = EVERY_PAGE.map(({ html }) => html).join("\n");

function localPaths(html) {
  const single = ["src", "href", "content", "data-light"].flatMap((name) => attributeValues(html, name)).map((value) => value.replace(SITE_PREFIX, ""));
  const sets = attributeValues(html, "srcset").flatMap((value) => value.split(",").map((candidate) => candidate.trim().split(/\s+/)[0]));
  return [...new Set([...single, ...sets].filter((path) => path.startsWith("/assets/")).map((path) => path.split("?")[0]))];
}

function staticGraph(name, seen = new Set()) {
  if (seen.has(name)) return seen;
  seen.add(name);
  for (const [, next] of read(`assets/js/${name}`).matchAll(/^(?:import|export)\s(?:[^"';]*\sfrom\s*)?"\.\/([\w-]+\.js)/gm)) staticGraph(next, seen);
  return seen;
}

const weight = (files) => files.reduce((sum, file) => sum + gzipSize(file), 0);

for (const { name, html } of EVERY_PAGE) {
  test(`${name}: todo arquivo que a página aponta existe`, () => {
    assert.deepEqual(localPaths(html).filter((path) => !existsSync(`${ROOT}${path}`)), []);
  });
}

for (const { name, html } of EVERY_PAGE) {
  test(`${name}: toda classe usada em um desenho tem estilo nas folhas da página`, () => {
    const styles = localPaths(html).filter((path) => path.endsWith(".css")).map((path) => read(path.slice(1))).join("\n");
    const drawn = (html.match(/<svg\b[\s\S]*?<\/svg>/g) ?? []).flatMap((svg) => attributeValues(svg, "class")).flatMap((value) => value.split(/\s+/));
    assert.deepEqual([...new Set(drawn)].filter((name) => !new RegExp(`\\.${name}(?![\\w-])`).test(styles)), []);
  });
}

test("todo arquivo que o CSS aponta existe", () => {
  const paths = [...css.matchAll(/url\("([^"#][^"]*)"\)/g)].map((match) => match[1]);
  assert.ok(paths.length > 0);
  assert.deepEqual(paths.filter((path) => !existsSync(`${ROOT}${path}`)), []);
});

test("nenhum arquivo de assets fica sem uso", () => {
  const isUsed = (file) => pages.includes(`/${file}`) || css.includes(`/${file}`) || scripts.includes(`"./${file.split("/").pop()}"`) || file.endsWith("-OFL.txt");
  assert.deepEqual(assets.filter((file) => !isUsed(file)), []);
});

test("CSS e módulos usam um só carimbo de versão", () => {
  const stamps = [...pages.matchAll(/\/assets\/(?:css|js)\/[\w-]+\.(?:css|js)\?v=([0-9a-f]+)/g)].map((match) => match[1]);
  assert.equal(new Set(stamps).size, 1);
});

test("comprimido, o JavaScript inicial fica abaixo de 10 KB, o céu do topo abaixo de 14 KB, a página da cópia abaixo de 4 KB e o resto todo abaixo de 25 KB", () => {
  const graphOf = (entry) => [...staticGraph(entry)].map((name) => `assets/js/${name}`);
  const initial = graphOf("main.js");
  assert.ok(weight(initial) < 10 * KB, `${weight(initial)} bytes`);
  const sky = graphOf("sky.js").filter((file) => !initial.includes(file));
  assert.ok(weight(sky) < 14 * KB, `${weight(sky)} bytes`);
  const request = graphOf("access.js");
  const copy = graphOf("copy.js").filter((file) => !request.includes(file));
  assert.ok(weight(copy) < 4 * KB, `${weight(copy)} bytes`);
  const others = assets.filter((file) => file.endsWith(".js") && !sky.includes(file) && !copy.includes(file));
  assert.ok(weight(others) < 25 * KB, `${weight(others)} bytes`);
});

test("o céu do topo só é carregado depois da página", () => {
  assert.ok(![...staticGraph("main.js")].includes("sky.js"));
});

for (const { name, file, html } of EVERY_PAGE) {
  test(`${name}: menos de 20 KB de CSS e de 40 KB de HTML, comprimidos`, () => {
    const sheets = localPaths(html).filter((path) => path.endsWith(".css")).map((path) => path.slice(1));
    assert.ok(sheets.length > 0);
    assert.ok(weight(sheets) < 20 * KB, `${weight(sheets)} bytes de CSS`);
    assert.ok(gzipSize(file) < 40 * KB, `${gzipSize(file)} bytes de HTML`);
  });
}

test("a fonte fica abaixo de 40 KB e nenhuma imagem passa de 170 KB", () => {
  assert.ok(statSync(`${ROOT}/assets/fonts/onest-latin-wght.woff2`).size < 40 * KB);
  for (const file of assets.filter((path) => path.startsWith("assets/img/"))) assert.ok(statSync(`${ROOT}/${file}`).size < 170 * KB, file);
});

test("o projeto não tem dependências", () => {
  const manifest = JSON.parse(read("package.json"));
  assert.deepEqual([manifest.dependencies, manifest.devDependencies], [undefined, undefined]);
});

test("o código não tem comentários", () => {
  const withoutStrings = (line) => line.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, "").replaceAll("://", "");
  const isCommented = (line) => /(?:^|\s)\/\/|\/\*/.test(withoutStrings(line));
  const files = OWN_CODE.flatMap(filesIn).filter((file) => /\.(css|m?js)$/.test(file));
  assert.deepEqual(files.filter((file) => read(file).split("\n").some(isCommented)), []);
});
