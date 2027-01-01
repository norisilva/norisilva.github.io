import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { accessDatabase } from "./access-database.mjs";
import { findingsIn, isNeverSent } from "../tools/selection/inspection.mjs";
import { replaceItemSql } from "../tools/selection/sql.mjs";
import { Problem, readSelection } from "../tools/selection/selection.mjs";
import { read } from "./helpers.mjs";

const ITEM = "evolutionary-architecture";
const folders = [];
const SHARED_SECRET = ["ghp", "a".repeat(36)].join("_");

after(() => folders.forEach((folder) => rmSync(folder, { recursive: true, force: true })));

function write(folder, path, content) {
  mkdirSync(dirname(join(folder, path)), { recursive: true });
  writeFileSync(join(folder, path), content);
}

function repository(files) {
  const folder = mkdtempSync(join(tmpdir(), "recorte-"));
  folders.push(folder);
  const git = (...command) => execFileSync("git", ["-C", folder, "-c", "user.name=a", "-c", "user.email=a@a.example", "-c", "core.autocrlf=false", ...command], { stdio: "pipe" });
  git("init", "-q");
  for (const [path, content] of Object.entries(files)) write(folder, path, content);
  git("add", "-A");
  git("commit", "-qm", "inicio");
  return folder;
}

const chosen = (...paths) => paths.map((path) => ({ path, group: { pt: "Regras", en: "Rules" }, note: { pt: "Nota.", en: "Note." } }));
const problemOf = (folder, files) => {
  try {
    readSelection(ITEM, { folder, files });
  } catch (error) {
    assert.ok(error instanceof Problem, error.stack);
    return error.message;
  }
  return null;
};

test("o recorte sai na ordem da lista, com o commit de onde veio", () => {
  const folder = repository({ "src/A.java": "class A {}\n", "src/B.java": "class B {}\n", "src/C.java": "class C {}\n" });
  const { files, commit, total } = readSelection(ITEM, { folder, files: chosen("src/B.java", "src/A.java") });
  assert.deepEqual(files.map(({ path, text }) => [path, text]), [["src/B.java", "class B {}\n"], ["src/A.java", "class A {}\n"]]);
  assert.match(commit, /^[0-9a-f]{7,}/);
  assert.equal(total, 3);
});

test("arquivo fora da pasta, inexistente, binário, grande ou repetido é recusado", () => {
  const folder = repository({ "A.java": "class A {}\n", "bin.java": Buffer.from([1, 0, 2]), "grande.java": "a".repeat(70_000) });
  write(folder, "../fora-do-recorte.java", "x");
  after(() => rmSync(join(folder, "../fora-do-recorte.java"), { force: true }));
  for (const path of ["../fora-do-recorte.java", "nada.java", "bin.java", "grande.java", "C:/Windows/win.ini"]) assert.match(problemOf(folder, chosen(path)), new RegExp(path.split("/").at(-1)));
  assert.match(problemOf(folder, chosen("A.java", "A.java")), /repetido/);
  assert.match(problemOf(folder, []), /nenhum arquivo/i);
});

test("nota ou grupo faltando em um idioma é recusado", () => {
  const folder = repository({ "A.java": "class A {}\n" });
  const [file] = chosen("A.java");
  assert.match(problemOf(folder, [{ ...file, note: { pt: "Nota." } }]), /A\.java/);
  assert.match(problemOf(folder, [{ ...file, group: { pt: "Regras", en: "" } }]), /A\.java/);
});

test("pasta dentro de um repositório lê os arquivos dela, não os da raiz", () => {
  const folder = repository({ "AGENTS.md": "raiz\n", "parte/AGENTS.md": "parte\n" });
  assert.equal(readSelection(ITEM, { folder: join(folder, "parte"), files: chosen("AGENTS.md") }).files[0].text, "parte\n");
});

test("pasta com mudança pendente é recusada", () => {
  const folder = repository({ "A.java": "class A {}\n" });
  write(folder, "novo.txt", "a");
  assert.match(problemOf(folder, chosen("A.java")), /pendente/);
});

test("arquivo que não está no git é recusado mesmo com a pasta limpa", () => {
  const folder = repository({ "A.java": "class A {}\n", ".gitignore": "Local.java\n" });
  write(folder, "Local.java", "class Local {}\n");
  assert.match(problemOf(folder, chosen("Local.java")), /Local\.java/);
});

for (const path of ["pom.xml", "backend/build.gradle.kts", "package-lock.json", "pyproject.toml", "requirements.txt", "Dockerfile", "compose.yaml", "src/main/resources/application.yaml", "application-test.properties", ".env", ".env.local", "LICENSE", "start.bat", "scripts/install.sh", "scripts/subir.sh", "mvnw", ".agents/a.md", "doc/a.png", "setup.exe", "api/openapi.yaml", ".github/workflows/ci.yml", "config/id_rsa"]) {
  test(`${path} nunca entra`, () => assert.equal(isNeverSent(path), true));
}

for (const path of ["AGENTS.md", "docs/decisoes/001-limites.md", "regras/conferir.sh", "regras/carga.js", "src/A.java", "src/core.py"]) {
  test(`${path} pode entrar`, () => assert.equal(isNeverSent(path), false));
}

test("a varredura acha segredo e dado pessoal, e a mensagem nunca traz o valor", () => {
  const samples = { "chave-aws": ["AKIA", "ABCDEFGHIJKLMNOP"].join(""), "token do GitHub": SHARED_SECRET, "e-mail": "pessoa@empresa.com.br", "senha ou segredo atribuído": 'password = "umaSenha123"', CPF: "123.456.789-09", "caminho com nome de usuário": "C:\\Users\\Fulano\\x", "credencial em URL": "https://a:b@servidor.example" };
  for (const text of Object.values(samples)) {
    const folder = repository({ "A.java": `class A {}\n${text}\n` });
    const message = problemOf(folder, chosen("A.java"));
    assert.match(message, /A\.java: \S/);
    assert.ok(!message.includes(text), message);
  }
  assert.deepEqual(findingsIn('double tarifa = 0.005; import br.com.demo.tarifas.A; @AnalyzeClasses(packages = "br.com")'), []);
});

test("segredo na nota também barra", () => {
  const folder = repository({ "A.java": "class A {}\n" });
  const [file] = chosen("A.java");
  assert.match(problemOf(folder, [{ ...file, note: { pt: `Veja ${SHARED_SECRET}`, en: "Note." } }]), /A\.java/);
});

test("o envio troca o recorte inteiro do item e não toca nos outros", () => {
  const database = accessDatabase();
  const file = (path, text) => ({ path, section: { pt: "D'água", en: "Water" }, note: { pt: "Nota", en: "Note" }, text });
  database.execute(replaceItemSql("outro", [file("X.java", "x")]));
  database.execute(replaceItemSql(ITEM, [file("Velho.java", "v"), file("A.java", "a")]));
  database.execute(replaceItemSql(ITEM, [file("A.java", "it's; DROP TABLE files; --\n\\n")]));
  assert.deepEqual(database.rows("files").map(({ item, position, path, text }) => [item, position, path, text]), [["outro", 0, "X.java", "x"], [ITEM, 0, "A.java", "it's; DROP TABLE files; --\n\\n"]]);
  assert.deepEqual(JSON.parse(database.rows("files")[1].section), { pt: "D'água", en: "Water" });
});

test("o arquivo local com os caminhos fica fora do git", () => {
  assert.match(read(".gitignore"), /^tools\/selection\/selection\.local\.json$/m);
});
