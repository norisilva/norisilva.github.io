import { Refusal } from "../refusal.js";

const hideFailure = () => {
  throw new Refusal(502, "failed");
};

export function queries(database) {
  const ask = (sql, ...values) => database.prepare(sql).bind(...values);
  return {
    first: (...query) => Promise.resolve(ask(...query).first()).catch(hideFailure),
    all: (...query) => Promise.resolve(ask(...query).all()).then(({ results }) => results).catch(hideFailure),
    hasChanged: (...query) => Promise.resolve(ask(...query).run()).then(({ meta }) => meta.changes > 0).catch(hideFailure),
  };
}
