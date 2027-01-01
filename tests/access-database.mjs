import { DatabaseSync } from "node:sqlite";
import { read } from "./helpers.mjs";

export function accessDatabase() {
  const database = new DatabaseSync(":memory:");
  database.exec(read("cloudflare/conversation/access/schema.sql"));
  const statement = (sql, values = []) => ({
    bind: (...next) => statement(sql, next),
    first: async () => database.prepare(sql).get(...values) ?? null,
    all: async () => ({ results: database.prepare(sql).all(...values) }),
    run: async () => ({ meta: { changes: Number(database.prepare(sql).run(...values).changes) } }),
  });
  return { prepare: (sql) => statement(sql), execute: (sql) => database.exec(sql), rows: (table) => database.prepare(`SELECT * FROM ${table}`).all() };
}

export function publish(database, item, paths) {
  for (const [position, path] of paths.entries()) {
    const section = JSON.stringify({ pt: "As regras", en: "The rules" });
    const note = JSON.stringify({ pt: `Nota de ${path}`, en: `Note on ${path}` });
    database.prepare("INSERT INTO files VALUES (?, ?, ?, ?, ?, ?)").bind(item, position, path, section, note, `class ${path} {\n}`).run();
  }
}
