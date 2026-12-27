import assert from "node:assert/strict";
import { test } from "node:test";
import vm from "node:vm";
import { read } from "./helpers.mjs";

const KEY = "chave";
const HOLD = { action: "hold", id: "abc123", title: "A confirmar: Palestra", description: "Pedido", start: "2026-12-29T20:30:00-03:00", end: "2026-12-29T21:00:00-03:00", email: "marina@empresa-exemplo.com.br" };
const ACCEPT = { action: "accept", id: HOLD.id, title: "Conversa", description: "Pedido", email: HOLD.email };
const RELEASE = { action: "release", id: HOLD.id };

const waiting = { status: "confirmed", extendedProperties: { private: { state: "waiting" } } };
const accepted = { status: "confirmed", extendedProperties: { private: { state: "accepted" } } };

const failure = (code) => Object.assign(new Error("falha"), { details: { code } });

function google({ busy = [], pages = [{ items: [] }], find = () => waiting, storedKey = KEY } = {}) {
  const calls = [];
  const record = (name, answer = () => {}) => (...values) => {
    calls.push([name, ...structuredClone(values)]);
    return answer(...values);
  };
  const context = vm.createContext({
    PropertiesService: { getScriptProperties: () => ({ getProperty: (name) => (name === "KEY" ? storedKey : null) }) },
    LockService: { getScriptLock: () => ({ waitLock: record("lock"), releaseLock: record("unlock") }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (text) => ({ setMimeType: () => text }) },
    Calendar: {
      Freebusy: { query: record("query", () => ({ calendars: { primary: { busy } } })) },
      Events: {
        list: record("list", (_, { pageToken }) => pages[pageToken ?? 0]),
        get: () => find(),
        insert: record("insert"),
        patch: record("patch"),
        remove: record("remove"),
      },
    },
  });
  vm.runInContext(read("google/calendar/Code.js"), context);
  const post = (content) => JSON.parse(context.doPost({ postData: { contents: JSON.stringify({ key: KEY, ...content }) } }));
  return { calls, post, named: (name) => calls.filter(([called]) => called === name).map(([, ...values]) => values) };
}

const changes = ({ named }) => ["insert", "patch", "remove"].flatMap(named).length;

test("sem a chave certa a agenda não faz nada", () => {
  for (const [key, storedKey] of [["outra", KEY], [undefined, KEY], [null, null]]) {
    const { post, calls } = google({ storedKey });
    assert.deepEqual(post({ ...HOLD, key }), { ok: false });
    assert.equal(calls.length, 0);
  }
});

test("ação desconhecida é recusada", () => assert.deepEqual(google().post({ action: "toString" }), { ok: false }));

test("a consulta pergunta pelo período pedido e devolve só início e fim", () => {
  const busy = [{ start: "2026-12-29T23:00:00Z", end: "2026-12-29T23:30:00Z" }];
  const { post, named } = google({ busy });
  assert.deepEqual(post({ action: "busy", from: "2026-12-28", to: "2027-01-10" }), { ok: true, busy });
  assert.deepEqual(named("query"), [[{ timeMin: "2026-12-28", timeMax: "2027-01-10", items: [{ id: "primary" }] }]]);
});

test("o pedido ocupa o horário, fica marcado como à espera e não convida ninguém", () => {
  const { post, named, calls } = google();
  assert.deepEqual(post(HOLD), { ok: true });
  const [[event, calendar]] = named("insert");
  assert.equal(calendar, "primary");
  assert.deepEqual([event.id, event.start.dateTime, event.end.dateTime], [HOLD.id, HOLD.start, HOLD.end]);
  assert.deepEqual([event.status, event.transparency, event.attendees], [undefined, undefined, undefined]);
  assert.deepEqual(event.extendedProperties.private, { requester: HOLD.email, state: "waiting" });
  assert.deepEqual([calls[0][0], calls.at(-1)[0]], ["lock", "unlock"]);
});

test("horário ocupado é recusado", () => {
  const taken = google({ busy: [{ start: HOLD.start, end: HOLD.end }] });
  assert.deepEqual(taken.post(HOLD), { ok: true, refused: "taken" });
  assert.equal(changes(taken), 0);
  assert.equal(taken.named("unlock").length, 1);
});

test("segundo pedido da mesma pessoa é recusado, mesmo que o Google só o mostre na página seguinte", () => {
  for (const pages of [[{ items: [{ id: "outro" }] }], [{ items: [], nextPageToken: 1 }, { items: [{ id: "outro" }] }]]) {
    const repeated = google({ pages });
    assert.deepEqual(repeated.post(HOLD), { ok: true, refused: "pending" });
    assert.equal(changes(repeated), 0);
    assert.equal(repeated.named("list")[0][1].privateExtendedProperty, `requester=${HOLD.email}`);
  }
});

test("aceitar confirma o horário, cria a chamada de vídeo e convida a pessoa", () => {
  const { post, named } = google();
  assert.deepEqual(post(ACCEPT), { ok: true });
  const [[change, calendar, id, options]] = named("patch");
  assert.deepEqual([change.summary, change.description], [ACCEPT.title, ACCEPT.description]);
  assert.deepEqual(change.attendees, [{ email: HOLD.email }]);
  assert.equal(change.extendedProperties.private.state, "accepted");
  assert.equal(change.conferenceData.createRequest.conferenceSolutionKey.type, "hangoutsMeet");
  assert.deepEqual([calendar, id], ["primary", HOLD.id]);
  assert.deepEqual(options, { conferenceDataVersion: 1, sendUpdates: "all" });
});

test("recusar apaga o pedido sem avisar pela agenda", () => {
  const { post, named } = google();
  assert.deepEqual(post(RELEASE), { ok: true });
  assert.deepEqual(named("remove"), [["primary", HOLD.id, { sendUpdates: "none" }]]);
});

const goneBy = {
  "apagado na agenda": () => ({ ...waiting, status: "cancelled" }),
  "já confirmado": () => accepted,
  "sem marca do serviço": () => ({ status: "confirmed" }),
  "inexistente": () => { throw failure(404); },
};

for (const [name, find] of Object.entries(goneBy)) {
  for (const request of [ACCEPT, RELEASE]) {
    test(`${request.action} em pedido ${name} não muda nada`, () => {
      const agenda = google({ find });
      assert.deepEqual(agenda.post(request), { ok: true, refused: "gone" });
      assert.equal(changes(agenda), 0);
    });
  }
}

test("falha passageira do Google não vira pedido encerrado", () => {
  const agenda = google({ find: () => { throw failure(503); } });
  assert.deepEqual(agenda.post(ACCEPT), { ok: false });
  assert.equal(changes(agenda), 0);
  assert.equal(agenda.named("unlock").length, 1);
});

test("o fuso é o de Brasília, o dono executa e o serviço consegue chamar", () => {
  const manifest = JSON.parse(read("google/calendar/appsscript.json"));
  assert.equal(manifest.timeZone, "America/Sao_Paulo");
  assert.deepEqual(manifest.webapp, { executeAs: "USER_DEPLOYING", access: "ANYONE_ANONYMOUS" });
  assert.deepEqual(manifest.oauthScopes, ["https://www.googleapis.com/auth/calendar.events", "https://www.googleapis.com/auth/calendar.freebusy"]);
});
