import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Problem } from "./selection.mjs";

export const SEND = "--send";

export function readSettings() {
  const file = new URL("selection.local.json", import.meta.url);
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    throw new Problem("Falta um tools/selection/selection.local.json legível. O README mostra o formato.");
  }
}

export function settingsOf(item, items = {}) {
  if (!Object.hasOwn(items, item ?? "")) throw new Problem(`Diga o item: ${Object.keys(items).join(", ")}`);
  return items[item];
}

export function upload(sql, { wrangler, config, database }) {
  const folder = mkdtempSync(join(tmpdir(), "selection-"));
  const file = join(folder, "selection.sql");
  try {
    writeFileSync(file, sql);
    const { status } = spawnSync(process.execPath, [wrangler, "d1", "execute", database, "--remote", "--yes", "--config", config, "--file", file], { stdio: "inherit" });
    if (status !== 0) throw new Problem("O envio falhou. O conteúdo anterior continua valendo.");
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

export function runCommand(command) {
  try {
    command(process.argv.slice(2));
  } catch (error) {
    if (!(error instanceof Problem)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}
