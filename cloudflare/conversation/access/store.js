import { Refusal } from "../refusal.js";

const MINUTE = 60_000;
const FILES_PER_MINUTE = 12;

const ACTIVE = "id = ?1 AND state = 'granted' AND ended_at IS NULL";

const hideFailure = () => {
  throw new Refusal(502, "failed");
};

export function accessStore(database) {
  const ask = (sql, ...values) => database.prepare(sql).bind(...values);
  const first = (...query) => Promise.resolve(ask(...query).first()).catch(hideFailure);
  const all = (...query) => Promise.resolve(ask(...query).all()).then(({ results }) => results).catch(hideFailure);
  const hasChanged = (...query) => Promise.resolve(ask(...query).run()).then(({ meta }) => meta.changes > 0).catch(hideFailure);

  return {
    register: (id, item) => hasChanged("INSERT OR IGNORE INTO grants (id, item, state) VALUES (?1, ?2, 'asked')", id, item),

    forget: (id) => hasChanged("DELETE FROM grants WHERE id = ?1 AND state = 'asked'", id),

    isPending: async (id) => Boolean(await first("SELECT 1 FROM grants WHERE id = ?1 AND state = 'asked'", id)),

    grant: (id, { name, company, email }, { now, until }) =>
      hasChanged("UPDATE grants SET state = 'granted', name = ?2, company = ?3, email = ?4, granted_at = ?5, expires_at = ?6 WHERE id = ?1 AND state = 'asked'", id, name, company, email, now, until),

    decline: (id) => hasChanged("UPDATE grants SET state = 'declined' WHERE id = ?1 AND state = 'asked'", id),

    reopen: (id) => hasChanged("UPDATE grants SET state = 'asked', name = NULL, company = NULL, email = NULL, granted_at = NULL, expires_at = NULL WHERE id = ?1", id),

    end: (id, now) => hasChanged(`UPDATE grants SET ended_at = ?2 WHERE ${ACTIVE}`, id, now),

    activeGrant: (id, now) => first(`SELECT id, item, name, email, expires_at AS until FROM grants WHERE ${ACTIVE} AND expires_at > ?2`, id, now),

    record: (id) => first("SELECT id, item, name, company, granted_at AS grantedAt, expires_at AS until, ended_at AS endedAt, (SELECT COUNT(*) FROM files WHERE files.item = grants.item) AS total FROM grants WHERE id = ?1 AND state = 'granted'", id),

    openings: (id) => all("SELECT path, MIN(opened_at) AS openedAt, COUNT(*) AS times FROM openings WHERE grant_id = ?1 GROUP BY path ORDER BY openedAt", id),

    async erase(expiredBy) {
      await hasChanged("DELETE FROM openings WHERE grant_id IN (SELECT id FROM grants WHERE expires_at <= ?1)", expiredBy);
      await hasChanged("DELETE FROM grants WHERE expires_at <= ?1", expiredBy);
    },

    route: (item) => all("SELECT path, section, note FROM files WHERE item = ?1 ORDER BY position", item),

    file: (item, path) => first("SELECT text FROM files WHERE item = ?1 AND path = ?2", item, path),

    recordOpening: (id, path, now) =>
      hasChanged(`INSERT INTO openings (grant_id, path, opened_at) SELECT ?1, ?2, ?3 WHERE (SELECT COUNT(*) FROM openings WHERE grant_id = ?1 AND opened_at > ?4) < ${FILES_PER_MINUTE}`, id, path, now, now - MINUTE),
  };
}
