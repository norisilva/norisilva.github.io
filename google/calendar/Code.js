const CALENDAR_ID = "primary";
const LOCK_WAIT = 10000;
const WAITING = "waiting";
const ACCEPTED = "accepted";
const WAITING_COLOR = "5";
const ACCEPTED_COLOR = "10";
const MISSING = [404, 410];

function readBusy({ from, to }) {
  const { calendars } = Calendar.Freebusy.query({ timeMin: from, timeMax: to, items: [{ id: CALENDAR_ID }] });
  return Object.values(calendars)[0].busy.map(({ start, end }) => ({ start, end }));
}

function hasOpenRequest(email) {
  const search = { privateExtendedProperty: `requester=${email}`, timeMin: new Date().toISOString() };
  let page = {};
  do {
    page = Calendar.Events.list(CALENDAR_ID, { ...search, pageToken: page.nextPageToken });
    if (page.items.length > 0) return true;
  } while (page.nextPageToken);
  return false;
}

function insertRequest({ id, title, description, start, end, email }) {
  if (hasOpenRequest(email)) return { refused: "pending" };
  if (readBusy({ from: start, to: end }).length > 0) return { refused: "taken" };
  const event = {
    id,
    summary: title,
    description,
    colorId: WAITING_COLOR,
    start: { dateTime: start },
    end: { dateTime: end },
    extendedProperties: { private: { requester: email, state: WAITING } },
  };
  Calendar.Events.insert(event, CALENDAR_ID);
  return {};
}

function findEvent(id) {
  try {
    return Calendar.Events.get(CALENDAR_ID, id);
  } catch (error) {
    if (MISSING.includes(error.details?.code)) return null;
    throw error;
  }
}

function isWaiting(id) {
  const event = findEvent(id);
  return event !== null && event.status !== "cancelled" && event.extendedProperties?.private?.state === WAITING;
}

function inviteRequester({ id, title, description, email }) {
  if (!isWaiting(id)) return { refused: "gone" };
  const change = {
    summary: title,
    description,
    colorId: ACCEPTED_COLOR,
    attendees: [{ email }],
    extendedProperties: { private: { state: ACCEPTED } },
    conferenceData: { createRequest: { requestId: id, conferenceSolutionKey: { type: "hangoutsMeet" } } },
  };
  Calendar.Events.patch(change, CALENDAR_ID, id, { conferenceDataVersion: 1, sendUpdates: "all" });
  return {};
}

function removeRequest({ id }) {
  if (!isWaiting(id)) return { refused: "gone" };
  Calendar.Events.remove(CALENDAR_ID, id, { sendUpdates: "none" });
  return {};
}

function oneAtATime(task) {
  return (content) => {
    const lock = LockService.getScriptLock();
    lock.waitLock(LOCK_WAIT);
    try {
      return task(content);
    } finally {
      lock.releaseLock();
    }
  };
}

const ACTIONS = new Map([
  ["busy", (content) => ({ busy: readBusy(content) })],
  ["hold", oneAtATime(insertRequest)],
  ["accept", oneAtATime(inviteRequester)],
  ["release", oneAtATime(removeRequest)],
]);

function answer({ key, action, ...content }) {
  const expected = PropertiesService.getScriptProperties().getProperty("KEY");
  if (!expected || key !== expected || !ACTIONS.has(action)) return { ok: false };
  try {
    return { ok: true, ...ACTIONS.get(action)(content) };
  } catch {
    return { ok: false };
  }
}

function doPost(event) {
  const body = answer(JSON.parse(event.postData.contents));
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
