const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const BRASILIA_OFFSET = -3 * HOUR;
const BRASILIA_SUFFIX = "-03:00";
const HORIZON_DAYS = 14;
const NOTICE = 4 * HOUR;

export const SESSION = HOUR / 2;

const WEEKDAY = Object.freeze(["20:00", "20:30"]);
const SATURDAY = Object.freeze(["09:00", "09:30"]);
const TIMES_BY_DAY = Object.freeze([[], WEEKDAY, WEEKDAY, WEEKDAY, WEEKDAY, WEEKDAY, SATURDAY]);

const inBrasilia = (instant) => new Date(instant + BRASILIA_OFFSET);

export const endOf = (start) => `${inBrasilia(Date.parse(start) + SESSION).toISOString().slice(0, 19)}${BRASILIA_SUFFIX}`;

function startsOn(instant) {
  const day = inBrasilia(instant);
  return TIMES_BY_DAY[day.getUTCDay()].map((time) => `${day.toISOString().slice(0, 10)}T${time}:00${BRASILIA_SUFFIX}`);
}

function offered(now) {
  const days = Array.from({ length: HORIZON_DAYS + 1 }, (_, index) => now + index * DAY);
  return days.flatMap(startsOn).filter((start) => Date.parse(start) >= now + NOTICE);
}

const overlaps = (start, busy) => Date.parse(start) < Date.parse(busy.end) && Date.parse(start) + SESSION > Date.parse(busy.start);

export const horizon = (now) => ({ from: new Date(now).toISOString(), to: new Date(now + (HORIZON_DAYS + 1) * DAY).toISOString() });

export const openings = (now, busyTimes) => offered(now).filter((start) => !busyTimes.some((busy) => overlaps(start, busy)));

export const isOffered = (start, now) => offered(now).includes(start);
