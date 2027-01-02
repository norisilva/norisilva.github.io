import assert from "node:assert/strict";
import { test } from "node:test";
import { createService } from "../cloudflare/conversation/worker.js";

const PAGE = "https://parceria.example/invite";
const CODE = "codigo-de-teste-bem-longo";
const OWNER = "dono@example.org";
const NUMBER = "5500000000000";
const NOW = Date.parse("2027-01-04T10:00:00-03:00");
const HOUR = 60 * 60 * 1000;
const TEAMS = "https://teams.microsoft.com/l/meetup-join/19%3ameeting_abc%40thread.v2/0?context=%7b%7d";

const INVITE = {
  id: "0f0e0d0c-0b0a-4908-8706-050403020100",
  created: String(NOW),
  title: "Arquitetura do projeto",
  guests: "ana@empresa.com.br, bruno@gmail.com",
  date: "2027-01-05",
  time: "14:30",
  minutes: "45",
  place: "teams",
  address: TEAMS,
  note: "Levar o desenho atual.",
};

const freely = { limit: async () => ({ success: true }) };

function scene({ env, failing = [], limiter = freely } = {}) {
  const time = { now: NOW };
  const letters = [];
  const send = async (url, init) => {
    assert.match(url, /resend/);
    const letter = JSON.parse(init.body);
    if (failing.includes(letter.to[0])) return new Response(null, { status: 500 });
    letters.push({ ...letter, once: init.headers["Idempotency-Key"] });
    return Response.json({ id: "1" });
  };
  const handle = createService({ send, clock: () => time.now, newId: () => INVITE.id });
  const settings = {
    ALLOWED_ORIGIN: "https://norisilva.github.io",
    SENDER: "Nori Silva <conversa@example.org>",
    TURNSTILE_SECRET: "a",
    WHATSAPP_NUMBER: NUMBER,
    PASS_SECRET: "segredo-do-passe",
    RESEND_KEY: "b",
    OWNER_EMAIL: OWNER,
    CALENDAR_URL: "https://agenda.example/exec",
    CALENDAR_KEY: "c",
    INVITE_CODE: CODE,
    LIMITER: limiter,
    RECIPIENT_LIMITER: freely,
    ...env,
  };
  const visit = (cookie = "") => handle(new Request(PAGE, { headers: { Cookie: cookie } }), settings);
  const post = (fields, { cookie = "", site = "same-origin" } = {}) =>
    handle(new Request(PAGE, { method: "POST", headers: { Cookie: cookie, "Sec-Fetch-Site": site, "CF-Connecting-IP": "203.0.113.7" }, body: new URLSearchParams(fields) }), settings);
  const enter = async () => (await post({ code: CODE })).headers.get("Set-Cookie").split(";")[0];
  return { time, letters, settings, visit, post, enter };
}

const calendarIn = ({ attachments }) => Buffer.from(attachments[0].content, "base64").toString("utf8");
const unfolded = (calendar) => calendar.replaceAll("\r\n ", "");

async function sent(changes = {}, options) {
  const stage = scene(options);
  const response = await stage.post({ ...INVITE, ...changes }, { cookie: await stage.enter() });
  return { ...stage, status: response.status, page: await response.text() };
}

for (const [situation, code] of [["ausente", undefined], ["curto", "1234567890123456789"]]) {
  test(`com o código ${situation} no cofre a página não existe`, async () => {
    const { visit, post } = scene({ env: { INVITE_CODE: code } });
    assert.equal((await visit()).status, 404);
    assert.equal((await post({ code: code ?? "" })).status, 404);
  });
}

test("quem chega sem sessão só vê o pedido do código", async () => {
  const response = await scene().visit();
  const page = await response.text();
  assert.match(page, /name="code"/);
  assert.doesNotMatch(page, /name="guests"/);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.match(response.headers.get("Content-Security-Policy"), /default-src 'none'.*frame-ancestors 'none'/);
});

test("o código errado não abre sessão", async () => {
  const response = await scene().post({ code: `${CODE}x` });
  assert.equal(response.status, 403);
  assert.equal(response.headers.get("Set-Cookie"), null);
});

test("as tentativas de código têm limite por endereço", async () => {
  const keys = [];
  const limiter = { limit: async ({ key }) => ({ success: keys.push(key) > 1 }) };
  const response = await scene({ limiter }).post({ code: CODE });
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("Set-Cookie"), null);
  assert.match(keys[0], /203\.0\.113\.7/);
});

test("o código certo abre a sessão em cookie que script e outro site não usam", async () => {
  const { post, visit } = scene();
  const response = await post({ code: ` ${CODE} ` });
  const cookie = response.headers.get("Set-Cookie");
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("Location"), "/invite");
  for (const trait of [/^__Host-/, /; HttpOnly/, /; Secure/, /; SameSite=Strict/, /; Path=\//, /; Max-Age=43200/]) assert.match(cookie, trait);
  assert.ok(!cookie.includes(CODE));
  assert.match(await (await visit(cookie.split(";")[0])).text(), /name="guests"/);
});

test("a sessão acaba em 12 horas e quando o código muda", async () => {
  const stage = scene();
  const cookie = await stage.enter();
  stage.time.now += 12 * HOUR;
  assert.match(await (await stage.visit(cookie)).text(), /name="code"/);
  const changed = scene({ env: { INVITE_CODE: "outro-codigo-tambem-longo" } });
  assert.match(await (await changed.visit(cookie)).text(), /name="code"/);
});

test("sem sessão, com cookie falso ou vindo de outro site, nada é enviado", async () => {
  const stage = scene();
  const cookie = await stage.enter();
  assert.equal((await stage.post(INVITE)).status, 401);
  assert.equal((await stage.post(INVITE, { cookie: "__Host-invite=abcdef" })).status, 401);
  for (const site of ["cross-site", "same-site", "none", ""]) assert.equal((await stage.post(INVITE, { cookie, site })).status, 403, site);
  assert.deepEqual(stage.letters, []);
});

test("cada convidado e o dono recebem o convite em carta separada", async () => {
  const { letters, status, page } = await sent();
  assert.equal(status, 200);
  assert.match(page, /Convite enviado/);
  assert.deepEqual(letters.map(({ to }) => to), [["ana@empresa.com.br"], ["bruno@gmail.com"], [OWNER]]);
  for (const letter of letters) {
    assert.equal(letter.reply_to, OWNER);
    assert.equal(letter.subject, "Convite: Arquitetura do projeto");
    assert.match(letter.text, /terça-feira, 5 de janeiro/);
    assert.match(letter.text, /14:30/);
    assert.match(letter.text, /45 minutos/);
    assert.ok(letter.text.includes(TEAMS));
    assert.match(letter.text, /Levar o desenho atual\./);
    assert.match(letter.attachments[0].filename, /\.ics$/);
    assert.match(letter.attachments[0].content_type, /^text\/calendar;.*method=REQUEST/);
  }
});

test("o anexo tem hora em UTC, local, organizador e convidados", async () => {
  const { letters } = await sent();
  const calendar = unfolded(calendarIn(letters[0]));
  for (const line of [
    "METHOD:REQUEST",
    "DTSTAMP:20270104T130000Z",
    "DTSTART:20270105T173000Z",
    "DTEND:20270105T181500Z",
    "SUMMARY:Arquitetura do projeto",
    `LOCATION:${TEAMS}`,
    `ORGANIZER;CN=Nori Silva:mailto:${OWNER}`,
  ]) assert.ok(calendar.includes(`\r\n${line}\r\n`), line);
  assert.match(calendar, /ATTENDEE[^\r\n]*RSVP=TRUE:mailto:ana@empresa\.com\.br\r\n/);
  assert.match(calendar, /ATTENDEE[^\r\n]*RSVP=TRUE:mailto:bruno@gmail\.com\r\n/);
  assert.match(calendar, /\r\nUID:[\da-f]{64}@norisilva\.github\.io\r\n/);
  assert.ok(calendar.startsWith("BEGIN:VCALENDAR\r\n") && calendar.endsWith("END:VCALENDAR\r\n"));
});

test("nenhuma linha do anexo passa de 75 bytes nem parte um acento", async () => {
  const { letters } = await sent({ title: "Reunião de integração e operação ".repeat(3).trim() });
  const calendar = calendarIn(letters[0]);
  assert.ok(calendar.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
  assert.ok(unfolded(calendar).includes("Reunião de integração e operação Reunião de integração e operação"));
});

test("texto digitado não cria linha no anexo nem marcação na carta ou na página", async () => {
  const { letters, page } = await sent({ title: "Um; dois, três\\ <b>x</b>\r\nATTENDEE:mailto:intruso@example.org", note: "a\nBEGIN:VALARM" });
  const calendar = unfolded(calendarIn(letters[0]));
  assert.ok(calendar.includes("SUMMARY:Um\\; dois\\, três\\\\ <b>x</b> ATTENDEE:mailto:intruso@example.org\r\n"));
  assert.doesNotMatch(calendar, /\r\n(?:ATTENDEE:mailto:intruso|BEGIN:VALARM)/);
  for (const markup of [letters[0].html, page]) assert.ok(!markup.includes("<b>x</b>"));
});

test("no WhatsApp o local é o número do cofre, que não aparece no formulário", async () => {
  const { letters, visit, enter } = await sent({ place: "whatsapp", address: "" });
  assert.ok(unfolded(calendarIn(letters[0])).includes(`LOCATION:WhatsApp: https://wa.me/${NUMBER}`));
  assert.ok(!(await (await visit(await enter())).text()).includes(NUMBER));
});

test("outro local aceita texto livre", async () => {
  const { letters } = await sent({ place: "other", address: "Rua Um, 100" });
  assert.ok(unfolded(calendarIn(letters[0])).includes("LOCATION:Rua Um\\, 100\r\n"));
});

for (const [problem, changes] of [
  ["sem convidado", { guests: "  " }],
  ["com e-mail malformado", { guests: "ana@empresa" }],
  ["com quebra escondida no e-mail", { guests: "ana;x=y@empresa.com.br" }],
  ["com convidados demais", { guests: Array.from({ length: 11 }, (_, index) => `p${index}@empresa.com.br`).join(" ") }],
  ["sem assunto", { title: "" }],
  ["no passado", { date: "2027-01-03" }],
  ["em dia que não existe", { date: "2027-02-31" }],
  ["em hora que não existe", { time: "25:00" }],
  ["com duração fora da lista", { minutes: "7" }],
  ["com local desconhecido", { place: "zoom" }],
  ["com Teams sem link", { address: "" }],
  ["com link de Teams falso", { address: "https://teams.microsoft.com.golpe.example/l/x" }],
  ["com link de Teams que leva usuário", { address: "https://golpe.example@teams.microsoft.com/l/x" }],
  ["com link que não é https", { address: "javascript:alert(1)" }],
  ["sem outro local", { place: "other", address: "" }],
  ["com identificador trocado", { id: "x\r\ny" }],
]) {
  test(`convite ${problem} volta ao formulário e nada sai`, async () => {
    const { letters, status, page } = await sent(changes);
    assert.equal(status, 422);
    assert.deepEqual(letters, []);
    assert.match(page, /role="alert"/);
    assert.match(page, /name="guests"/);
  });
}

test("o formulário recusado guarda o que foi digitado", async () => {
  const { page } = await sent({ guests: "ana@empresa" });
  for (const text of ["Arquitetura do projeto", "ana@empresa", "2027-01-05", "14:30", "Levar o desenho atual.", INVITE.id]) assert.ok(page.includes(text), text);
  assert.match(page, /value="45" selected/);
  assert.match(page, /value="teams" checked/);
});

test("convidado repetido recebe uma vez", async () => {
  const { letters } = await sent({ guests: "ana@empresa.com.br\nANA@empresa.com.br" });
  assert.deepEqual(letters.map(({ to }) => to[0]), ["ana@empresa.com.br", OWNER]);
});

test("quando uma carta falha, a página diz qual e reenviar não duplica as outras", async () => {
  const failing = ["bruno@gmail.com"];
  const stage = scene({ failing });
  const cookie = await stage.enter();
  const response = await stage.post(INVITE, { cookie });
  assert.equal(response.status, 502);
  assert.match((await response.text()).match(/role="alert"[^]*?<\/p>/)[0], /bruno@gmail\.com/);
  const first = [...stage.letters];
  failing.length = 0;
  stage.letters.length = 0;
  stage.time.now += HOUR;
  assert.equal((await stage.post(INVITE, { cookie })).status, 200);
  assert.equal(new Set(stage.letters.map(({ once }) => once)).size, 3);
  for (const letter of first) assert.deepEqual(stage.letters.find(({ once }) => once === letter.once), letter);
});

test("corrigir um convite já enviado manda a correção como outro evento", async () => {
  const stage = scene();
  const cookie = await stage.enter();
  await stage.post(INVITE, { cookie });
  const response = await stage.post({ ...INVITE, time: "15:30" }, { cookie });
  assert.match(await response.text(), /peça para ignorarem este/);
  assert.equal(stage.letters.length, 6);
  assert.equal(new Set(stage.letters.map(({ once }) => once)).size, 6);
  const [before, after] = [stage.letters[0], stage.letters[3]].map((letter) => calendarIn(letter).match(/UID:\S+/)[0]);
  assert.notEqual(before, after);
});

test("tirar um convidado manda de novo o mesmo evento, com outra chave", async () => {
  const stage = scene();
  const cookie = await stage.enter();
  await stage.post(INVITE, { cookie });
  await stage.post({ ...INVITE, guests: "ana@empresa.com.br" }, { cookie });
  const [first, , , again] = stage.letters;
  assert.notEqual(first.once, again.once);
  assert.equal(calendarIn(first).match(/UID:\S+/)[0], calendarIn(again).match(/UID:\S+/)[0]);
});

test("os e-mails podem vir separados por ponto e vírgula, como no Outlook", async () => {
  const { letters } = await sent({ guests: "ana@empresa.com.br; bruno@gmail.com;" });
  assert.equal(letters.length, 3);
});

test("caractere de controle não chega à carta nem ao anexo", async () => {
  const { letters } = await sent({ title: "Um\u0000 do\u0008is\u0085", note: "tr\u001bês" });
  assert.equal(letters[0].subject, "Convite: Um dois");
  assert.ok(calendarIn(letters[0]).includes("DESCRIPTION:três\r\n"));
});

test("outro local com link mantém o texto na carta", async () => {
  const { letters } = await sent({ place: "other", address: "Sala 3 https://empresa.com.br/mapa" });
  assert.match(letters[0].text, /Local: Sala 3/);
});
