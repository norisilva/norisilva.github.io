import { quoted } from "../selection/sql.mjs";

const PIECE_BYTES = 60_000;

export function packageSql(item, { version, hash, zip }, now = Date.now()) {
  const pieces = Array.from({ length: Math.ceil(zip.length / PIECE_BYTES) }, (_, index) => zip.subarray(index * PIECE_BYTES, (index + 1) * PIECE_BYTES).toString("base64"));
  return [
    `DELETE FROM package_parts WHERE hash = ${quoted(hash)};`,
    ...pieces.map((bytes, position) => `INSERT INTO package_parts (hash, position, bytes) VALUES (${quoted(hash)}, ${position}, ${quoted(bytes)});`),
    `INSERT OR REPLACE INTO packages (item, hash, version, pieces) VALUES (${quoted(item)}, ${quoted(hash)}, ${quoted(version)}, ${pieces.length});`,
    `DELETE FROM package_parts WHERE hash NOT IN (SELECT hash FROM packages) AND hash NOT IN (SELECT hash FROM copies WHERE expires_at > ${now});`,
  ].join("\n");
}
