import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Problem, readSelection } from "./selection.mjs";
import { replaceItemSql } from "./sql.mjs";

const SEND = "--send";

function readSettings() {
  const file = new URL("selection.local.json", import.meta.url);
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    throw new Problem("Falta um tools/selection/selection.local.json legível. O README mostra o formato.");
  }
}

function describe(item, { commit, files, total }) {
  console.log(`${item}, commit ${commit}`);
  console.log(`${files.length} de ${total} arquivos (${Math.round((files.length / total) * 100)}%)\n`);
  files.forEach(({ path, section }, index) => console.log(`${index + 1}. [${section.pt}] ${path}`));
}

function upload(sql, { wrangler, config, database }) {
  const folder = mkdtempSync(join(tmpdir(), "selection-"));
  const file = join(folder, "selection.sql");
  try {
    writeFileSync(file, sql);
    const { status } = spawnSync(process.execPath, [wrangler, "d1", "execute", database, "--remote", "--yes", "--config", config, "--file", file], { stdio: "inherit" });
    if (status !== 0) throw new Problem("O envio falhou. O recorte anterior continua valendo.");
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

function run([item, option]) {
  const settings = readSettings();
  if (!Object.hasOwn(settings.items, item ?? "")) throw new Problem(`Diga o item: ${Object.keys(settings.items).join(", ")}`);
  const selection = readSelection(item, settings.items[item]);
  describe(item, selection);
  if (option !== SEND) {
    console.log(`\nNada foi enviado. Para enviar, repita com ${SEND}.`);
    return;
  }
  upload(replaceItemSql(item, selection.files), settings);
  console.log("\nRecorte enviado.");
}

try {
  run(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof Problem)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
