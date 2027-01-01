import { accessStore } from "./store.js";

export const RETENTION = 30 * 24 * 60 * 60 * 1000;

export async function eraseExpired(database, now) {
  if (database) await accessStore(database).erase(now - RETENTION);
}
