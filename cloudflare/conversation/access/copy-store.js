import { queries } from "./query.js";

const PIECES_PER_PART = 10;

export const partsOf = ({ pieces }) => Math.ceil(pieces / PIECES_PER_PART);

export function copyStore(database) {
  const { first, all, hasChanged } = queries(database);

  return {
    hasPackage: async (item) => Boolean(await first("SELECT 1 FROM packages WHERE item = ?1", item)),

    close: (id) => hasChanged("UPDATE grants SET state = 'copied' WHERE id = ?1 AND state = 'asked'", id),

    reopen: (id) => hasChanged("UPDATE grants SET state = 'asked' WHERE id = ?1 AND state = 'copied'", id),

    register: (id, { item, name, company, email }, { now, until }) =>
      first("INSERT INTO copies (id, item, hash, version, pieces, name, company, email, issued_at, expires_at) SELECT ?1, item, hash, version, pieces, ?3, ?4, ?5, ?6, ?7 FROM packages WHERE item = ?2 AND EXISTS (SELECT 1 FROM grants WHERE id = ?1 AND state = 'asked') ON CONFLICT (id) DO UPDATE SET hash = excluded.hash, version = excluded.version, pieces = excluded.pieces, issued_at = excluded.issued_at, expires_at = excluded.expires_at RETURNING number", id, item, name, company, email, now, until),

    discard: (id) => hasChanged("DELETE FROM copies WHERE id = ?1", id),

    find: (id, now) => first("SELECT number, item, hash, version, pieces, name, company, issued_at AS issuedAt, expires_at AS until FROM copies WHERE id = ?1 AND expires_at > ?2", id, now),

    async part(hash, index) {
      const start = index * PIECES_PER_PART;
      const pieces = await all("SELECT bytes FROM package_parts WHERE hash = ?1 AND position >= ?2 AND position < ?3 ORDER BY position", hash, start, start + PIECES_PER_PART);
      return pieces.map(({ bytes }) => bytes).join("");
    },
  };
}
