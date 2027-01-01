export const quoted = (text) => `'${text.replaceAll("'", "''")}'`;

const insertSql = (item, { path, section, note, text }, position) =>
  `INSERT INTO files (item, position, path, section, note, text) VALUES (${[quoted(item), position, quoted(path), quoted(JSON.stringify(section)), quoted(JSON.stringify(note)), quoted(text)].join(", ")});`;

export const replaceItemSql = (item, files) => [`DELETE FROM files WHERE item = ${quoted(item)};`, ...files.map((file, position) => insertSql(item, file, position))].join("\n");
