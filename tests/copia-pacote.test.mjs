import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { addFile } from "../assets/js/zip.js";
import { readPackage } from "../tools/copies/package.mjs";
import { packageSql } from "../tools/copies/sql.mjs";
import { Problem } from "../tools/selection/selection.mjs";

const SECRET = ["ghp", "a".repeat(36)].join("_");
const folders = [];
after(() => folders.forEach((folder) => rmSync(folder, { recursive: true, force: true })));

function repository(files) {
  const folder = mkdtempSync(join(tmpdir(), "copia-"));
  folders.push(folder);
  const git = (...command) => execFileSync("git", ["-C", folder, "-c", "user.name=a", "-c", "user.email=a@a.example", "-c", "core.autocrlf=false", ...command], { stdio: "pipe" }).toString().trim();
  git("init", "-q");
  for (const [path, content] of Object.entries({ LICENSE: "Apache License\n", ...files })) {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), content);
  }
  git("add", "-A");
  git("commit", "-qm", "inicio");
  return { folder, git };
}

function namesIn(zip) {
  const view = new DataView(zip.buffer, zip.byteOffset, zip.length);
  let end = zip.length - 22;
  while (view.getUint32(end, true) !== 0x06054b50) end -= 1;
  const names = [];
  for (let at = view.getUint32(end + 16, true), left = view.getUint16(end + 10, true); left > 0; left -= 1) {
    assert.equal(view.getUint32(at, true), 0x02014b50);
    const length = view.getUint16(at + 28, true);
    names.push(Buffer.from(zip.subarray(at + 46, at + 46 + length)).toString("utf8"));
    assert.equal(view.getUint32(view.getUint32(at + 42, true), true), 0x04034b50);
    at += 46 + length + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  return names.filter((name) => !name.endsWith("/"));
}

const problemOf = (settings) => {
  try {
    readPackage("item", settings);
  } catch (error) {
    assert.ok(error instanceof Problem, error.stack);
    return error.message;
  }
  return null;
};

test("o pacote sai do último commit, com a licença e sem o que ficou de fora", () => {
  const { folder } = repository({ "src/a.js": "a\n", "midia/video.mp4": "v" });
  const { zip, hash, version, files } = readPackage("item", { folder, leave: ["midia"] });
  assert.deepEqual(namesIn(zip).sort(), ["item/LICENSE", "item/src/a.js"]);
  assert.equal(hash, createHash("sha256").update(zip).digest("hex"));
  assert.match(version, /^[0-9a-f]{7,}$/);
  assert.equal(files, 2);
});

test("sem licença ou com mudança pendente, não há pacote", () => {
  const { folder, git } = repository({ "a.js": "a\n" });
  writeFileSync(join(folder, "b.js"), "b");
  assert.match(problemOf({ folder }), /pendente/);
  rmSync(join(folder, "b.js"));
  git("rm", "-q", "LICENSE");
  git("commit", "-qm", "sem licenca");
  assert.match(problemOf({ folder }), /LICENSE/);
});

test("achado não revisado barra o pacote, sem mostrar o valor, e a revisão vale só para aquele conteúdo", () => {
  const { folder, git } = repository({ "a.js": `const chave = "${SECRET}";\n`, "ok.js": "ok\n" });
  const problem = problemOf({ folder });
  assert.match(problem, /a\.js.*token do GitHub/);
  assert.ok(!problem.includes(SECRET));
  const reviewed = { "a.js": git("rev-parse", "HEAD:a.js") };
  assert.equal(problemOf({ folder, reviewed }), null);
  writeFileSync(join(folder, "a.js"), `const outra = "${SECRET}";\n`);
  git("commit", "-qam", "muda");
  assert.match(problemOf({ folder, reviewed }), /a\.js/);
});

test("arquivo de chave nunca entra, nem revisado", () => {
  for (const path of [".env", "certs/a.pem", "credentials.json"]) {
    const { folder, git } = repository({ [path]: "x\n" });
    assert.match(problemOf({ folder, reviewed: { [path]: git("rev-parse", `HEAD:${path}`) } }), /chave/, path);
  }
});

test("o pacote guarda o fim de linha do commit, seja qual for o ajuste do computador", () => {
  const { folder, git } = repository({ "iniciar.sh": "echo um\necho dois\n" });
  git("config", "core.autocrlf", "true");
  const before = readPackage("item", { folder }).hash;
  git("config", "core.autocrlf", "false");
  assert.equal(readPackage("item", { folder }).hash, before);
});

test("arquivo binário ou em UTF-16 aparece na lista do que não foi conferido, e submódulo barra", () => {
  const { folder, git } = repository({ "notas.txt": Buffer.from("segredo", "utf16le"), "a.js": "a\n" });
  assert.deepEqual(readPackage("item", { folder }).unchecked, ["notas.txt"]);
  git("update-index", "--add", "--cacheinfo", `160000,${git("rev-parse", "HEAD")},vendor`);
  git("commit", "-qm", "submodulo");
  mkdirSync(join(folder, "vendor"));
  assert.match(problemOf({ folder }), /vendor.*subm/);
});

test("cada comando do envio cabe no limite do banco", () => {
  const zip = Buffer.alloc(200_000, 7);
  const lines = packageSql("item", { version: "v1", hash: "abc", zip }).split("\n");
  assert.ok(lines.every((line) => line.length < 100_000 && line.endsWith(";")));
});

test("o registro entra no pacote sem mexer no resto", () => {
  const { folder } = repository({ "src/a.js": "a\n" });
  const { zip } = readPackage("item", { folder });
  const text = '{"nome":"José"}';
  const signed = addFile(new Uint8Array(zip), "item/REGISTRO.json", new TextEncoder().encode(text));
  assert.deepEqual(namesIn(signed).sort(), ["item/LICENSE", "item/REGISTRO.json", "item/src/a.js"]);
  assert.ok(Buffer.from(signed).includes(Buffer.from(text)));
});
