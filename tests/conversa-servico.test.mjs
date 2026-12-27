import assert from "node:assert/strict";
import { test } from "node:test";
import worker, { createService } from "../cloudflare/conversation/worker.js";
import { isCorporate } from "../cloudflare/conversation/corporate-email.js";
import { openings } from "../cloudflare/conversation/schedule.js";
import { openPass, sealPass } from "../cloudflare/conversation/pass.js";
import { HOME, attributeValues, read } from "./helpers.mjs";

const ORIGIN = "https://norisilva.github.io";
const SERVICE = "https://parceria.example";
const HOUR = 60 * 60 * 1000;
const SUNDAY_MORNING = Date.parse("2026-12-27T10:00:00-03:00");
const TUESDAY = "2026-12-29T20:30:00-03:00";
const NUMBER = "5500000000000";
const OWNER = "dono@example.org";

const REQUEST = {
  language: "pt",
  subject: "talk",
  message: "Semana de tecnologia da empresa, em abril, para 200 pessoas.",
  name: "Marina Costa",
  company: "Empresa Exemplo",
  email: "marina@empresa-exemplo.com.br",
};

const environment = (changes = {}) => ({
  ALLOWED_ORIGIN: ORIGIN,
  SENDER: "Nori Silva <conversa@example.org>",
  TURNSTILE_SECRET: "segredo-do-captcha",
  WHATSAPP_NUMBER: NUMBER,
  PASS_SECRET: "segredo-do-passe",
  RESEND_KEY: "chave-do-correio",
  OWNER_EMAIL: OWNER,
  CALENDAR_URL: "https://agenda.example/exec",
  CALENDAR_KEY: "chave-da-agenda",
  LIMITER: { limit: async () => ({ success: true }) },
  RECIPIENT_LIMITER: { limit: async () => ({ success: true }) },
  ...changes,
});

function scene({ human = true, hostname = "norisilva.github.io", busy = [], hold = {}, accept = {}, release = {}, now = SUNDAY_MORNING, env, mailStatus = 200, calendarPage } = {}) {
  const time = { now };
  const mail = { status: mailStatus };
  const letters = [];
  const calendar = [];
  const answers = { busy: { busy }, hold, accept, release };
  const send = async (url, init) => {
    if (url.includes("turnstile")) return Response.json({ success: human, hostname });
    if (url.includes("resend")) {
      letters.push({ ...JSON.parse(init.body), authorization: init.headers.Authorization, once: init.headers["Idempotency-Key"] });
      return Response.json({ id: "1" }, { status: mail.status });
    }
    const call = JSON.parse(init.body);
    calendar.push(call);
    if (calendarPage) return new Response(calendarPage, { headers: { "Content-Type": "text/html" } });
    return Response.json({ ok: call.key === "chave-da-agenda", ...answers[call.action] });
  };
  const handle = createService({ send, clock: () => time.now, newId: () => "0f0e0d0c-0b0a-0908-0706-050403020100" });
  const settings = environment(env);
  const post = (path, body, origin = ORIGIN) =>
    handle(new Request(`${SERVICE}${path}`, { method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify(body) }), settings);
  const visit = (address, init) => handle(new Request(address, init), settings);
  const decide = (address, choice) => visit(address, { method: "POST", body: new URLSearchParams({ choice }) });
  return { letters, calendar, time, mail, post, visit, decide };
}

const linkIn = (letter) => letter.html.match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&");

async function confirmed(options) {
  const stage = scene(options);
  await stage.post("/confirmation", { ...REQUEST, token: "ficha" });
  const pass = new URL(linkIn(stage.letters[0])).hash.replace("#conversa=", "");
  stage.letters.length = 0;
  return { ...stage, pass };
}

for (const email of ["ana@gmail.com", "ana@GMAIL.com", "ana@outlook.com.br", "ana@hotmail.com", "ana@yahoo.co.uk", "ana@icloud.com", "ana@uol.com.br", "ana@proton.me", "ana@gmx.de", "ana@yandex.ru", "ana@zoho.com", "ana@163.com", "ana@sapo.pt", "ana@superig.com.br", "ana@mailinator.com", "ana@yopmail.fr", "ana@guerrillamail.net", "ana@windowslive.com", "ana@foxmail.com", "ana@aim.com", "ana@hushmail.com", "ana@posteo.de", "ana@t-online.de", "ana@att.net", "ana@btinternet.com", "ana@bk.ru", "ana@list.ru", "ana@mail.ru", "ana@email.com", "ana@bol.com.br", "ana@pop.com.br", "ana@uai.com.br", "ana@brturbo.com.br", "ana@iol.pt", "ana@clix.pt", "ana@1secmail.com", "ana@temp-mail.io", "ana@moakt.com", "ana@emailondeck.com", "ana@mailnesia.com", "ana@grr.la", "ana@simplelogin.com", "ana@anonaddy.com", "ana@addy.io", "ana@mailfence.com", "ana@cox.net", "ana@sbcglobal.net", "ana@sfr.fr", "ana@virgilio.it", "ana@wp.pl", "ana@mail.pt"]) {
  test(`${email} é pessoal ou descartável`, () => assert.equal(isCorporate(email), false));
}

for (const email of ["ana@empresa.com.br", "ana@me.universidade.br", "ana@live.empresa.com", "ana@aluno.ufu.br", "ana@bol.com", "ana@pop.empresa.com"]) {
  test(`${email} é de empresa ou universidade`, () => assert.equal(isCorporate(email), true));
}

test("os horários são 20h e 20h30 de segunda a sexta, 9h e 9h30 no sábado e nunca no domingo", () => {
  const starts = openings(SUNDAY_MORNING, []);
  const hoursOf = (day) => starts.filter((start) => start.startsWith(day)).map((start) => start.slice(11, 16));
  assert.deepEqual(hoursOf("2026-12-29"), ["20:00", "20:30"]);
  assert.deepEqual(hoursOf("2027-01-02"), ["09:00", "09:30"]);
  assert.deepEqual(hoursOf("2027-01-03"), []);
  assert.ok(starts.every((start) => start.endsWith("-03:00")));
});

test("dá para marcar no mesmo dia, mas nunca a menos de quatro horas", () => {
  const today = (time) => openings(Date.parse(`2026-12-28T${time}:00-03:00`), []).filter((start) => start.startsWith("2026-12-28")).map((start) => start.slice(11, 16));
  assert.deepEqual(today("16:00"), ["20:00", "20:30"]);
  assert.deepEqual(today("16:01"), ["20:30"]);
  assert.deepEqual(today("16:31"), []);
});

test("horário ocupado na agenda não aparece", () => {
  const starts = openings(SUNDAY_MORNING, [{ start: "2026-12-30T23:00:00Z", end: "2026-12-30T23:30:00Z" }]);
  assert.ok(!starts.includes("2026-12-30T20:00:00-03:00"));
  assert.ok(starts.includes("2026-12-30T20:30:00-03:00"));
});

test("passe adulterado, vencido ou de outro tipo não abre", async () => {
  const pass = await sealPass({ kind: "conversation", until: 1000, name: "João" }, "segredo");
  const open = (text, kind, now, secret = "segredo") => openPass(text, { kind, secret, now });
  assert.equal((await open(pass, "conversation", 999)).name, "João");
  assert.equal(await open(pass, "conversation", 1000), null);
  assert.equal(await open(pass, "decision", 999), null);
  assert.equal(await open(pass, "conversation", 999, "outro"), null);
  assert.equal(await open(`${pass.slice(0, -4)}AAAA`, "conversation", 999), null);
  for (const broken of ["", ` ${pass}`, `${pass.slice(0, 5)}\t${pass.slice(5)}`, `${pass}=`, "a", "a.b", "%.%", undefined, 7]) assert.equal(await open(broken, "conversation", 999), null);
});

test("o pedido manda à pessoa um link de confirmação e nada chega ao dono", async () => {
  const { post, letters, calendar } = scene();
  const response = await post("/confirmation", { ...REQUEST, token: "ficha" });
  assert.equal(response.status, 204);
  assert.equal(letters.length, 1);
  assert.deepEqual(letters[0].to, [REQUEST.email]);
  assert.equal(letters[0].authorization, "Bearer chave-do-correio");
  assert.ok(linkIn(letters[0]).startsWith(`${ORIGIN}/#conversa=`));
  assert.ok(!JSON.stringify(letters[0]).includes(OWNER));
  assert.equal(calendar.length, 0);
});

test("o serviço aceita todo assunto que a página oferece", async () => {
  const subjects = attributeValues(read(HOME.pt), "data-subject");
  assert.ok(subjects.length > 0);
  for (const subject of subjects) {
    const { post, letters } = scene();
    await post("/confirmation", { ...REQUEST, subject, token: "ficha" });
    const pass = new URL(linkIn(letters[0])).hash.replace("#conversa=", "");
    await post("/message", { pass });
    assert.doesNotMatch(letters[1].subject, /undefined/, subject);
  }
});

test("o link de confirmação vale quatro horas", async () => {
  const { post, pass, time } = await confirmed();
  time.now += 4 * HOUR - 1;
  assert.equal((await post("/pass", { pass })).status, 200);
  time.now += 1;
  assert.equal((await post("/pass", { pass })).status, 410);
});

test("o passe não mostra a ninguém o que a pessoa escreveu", async () => {
  const { pass } = await confirmed();
  const readable = Buffer.from(pass, "base64url").toString("latin1");
  assert.doesNotMatch(readable, /Marina|empresa|talk/);
});

test("o serviço devolve o pedido confirmado para a página mostrar", async () => {
  const { post, pass } = await confirmed();
  assert.deepEqual(await (await post("/pass", { pass })).json(), REQUEST);
});

test("em inglês o link volta para a página em inglês", async () => {
  const { post, letters } = scene();
  await post("/confirmation", { ...REQUEST, language: "en", token: "ficha" });
  assert.ok(linkIn(letters[0]).startsWith(`${ORIGIN}/en/#conversa=`));
  assert.match(letters[0].subject, /Confirm/);
});

test("a carta de confirmação não repete nada que a pessoa escreveu", async () => {
  const { post, letters } = scene();
  await post("/confirmation", { ...REQUEST, name: "Compre em exemplo.com", token: "ficha" });
  assert.doesNotMatch(letters[0].text + letters[0].subject, /Compre|Semana de tecnologia/);
});

const refusals = [
  ["e-mail pessoal", { email: "marina@gmail.com" }, {}, 422, { reason: "personal" }],
  ["e-mail torto", { email: "marina" }, {}, 422, { reason: "invalid" }],
  ["pedido vazio", { message: "oi" }, {}, 422, { reason: "invalid" }],
  ["pedido enorme", { message: "a".repeat(601) }, {}, 422, { reason: "invalid" }],
  ["assunto desconhecido", { subject: "constructor" }, {}, 422, { reason: "invalid" }],
  ["idioma desconhecido", { language: "toString" }, {}, 422, { reason: "invalid" }],
  ["nome ausente", { name: undefined }, {}, 422, { reason: "invalid" }],
  ["robô", {}, { human: false }, 403, { reason: "failed" }],
  ["captcha resolvido em outro site", {}, { hostname: "exemplo.com" }, 403, { reason: "failed" }],
  ["cartas demais para o mesmo endereço", {}, { env: { RECIPIENT_LIMITER: { limit: async ({ key }) => ({ success: key !== REQUEST.email }) } } }, 429, { reason: "failed" }],
  ["pedidos demais", {}, { env: { LIMITER: { limit: async () => ({ success: false }) } } }, 429, { reason: "failed" }],
  ["correio fora do ar", {}, { mailStatus: 500 }, 502, { reason: "failed" }],
];

for (const [name, changes, options, status, body] of refusals) {
  test(`${name}: recusa`, async () => {
    const { post, letters } = scene(options);
    const response = await post("/confirmation", { ...REQUEST, token: "ficha", ...changes });
    assert.equal(response.status, status);
    assert.deepEqual(await response.json(), body);
    if (status !== 502) assert.equal(letters.length, 0);
  });
}

test("outra origem, método ou endereço não passam", async () => {
  const { post, visit } = scene();
  assert.equal((await post("/confirmation", { ...REQUEST, token: "ficha" }, "https://exemplo.com")).status, 403);
  assert.equal((await visit(`${SERVICE}/confirmation`, { headers: { Origin: ORIGIN } })).status, 405);
  assert.equal((await post("/toString", {})).status, 404);
  const preflight = await visit(`${SERVICE}/message`, { method: "OPTIONS", headers: { Origin: ORIGIN } });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("Access-Control-Allow-Origin"), ORIGIN);
});

for (const path of ["/pass", "/openings", "/whatsapp", "/message", "/booking"]) {
  test(`${path} sem e-mail confirmado não entrega nada`, async () => {
    const { post, letters, calendar } = scene();
    const response = await post(path, { pass: "a.b", start: TUESDAY });
    assert.equal(response.status, 410);
    assert.deepEqual(await response.json(), { reason: "expired" });
    assert.equal(letters.length + calendar.length, 0);
  });
}

test("depois de confirmar, o WhatsApp abre com a apresentação pronta", async () => {
  const { post, pass } = await confirmed();
  const { url } = await (await post("/whatsapp", { pass })).json();
  assert.ok(url.startsWith(`https://wa.me/${NUMBER}?text=`));
  const text = new URL(url).searchParams.get("text");
  for (const part of [REQUEST.name, REQUEST.company, REQUEST.message]) assert.ok(text.includes(part), part);
});

test("a mensagem chega ao dono e a resposta dele vai para a pessoa", async () => {
  const { post, pass, letters } = await confirmed();
  assert.equal((await post("/message", { pass })).status, 204);
  assert.deepEqual(letters[0].to, [OWNER]);
  assert.equal(letters[0].reply_to, REQUEST.email);
  assert.match(letters[0].subject, /Palestra: Marina Costa, Empresa Exemplo/);
});

test("repetir a mensagem não gera outra carta, e cada pedido tem a sua chave", async () => {
  const [first, second] = [await confirmed(), await confirmed()];
  await first.post("/message", { pass: first.pass });
  await first.post("/message", { pass: first.pass });
  await second.post("/message", { pass: second.pass });
  assert.ok(first.letters[0].once);
  assert.equal(first.letters[0].once, first.letters[1].once);
  assert.notEqual(first.letters[0].once, second.letters[0].once);
});

test("maiúsculas no e-mail não criam outra pessoa", async () => {
  const { post, letters, calendar } = scene();
  await post("/confirmation", { ...REQUEST, email: "Marina@Empresa-Exemplo.com.br", token: "ficha" });
  const pass = new URL(linkIn(letters[0])).hash.replace("#conversa=", "");
  await post("/booking", { pass, start: TUESDAY });
  assert.equal(calendar[0].email, REQUEST.email);
});

test("etiqueta no e-mail não cria outra pessoa, mas a carta vai para o endereço escrito", async () => {
  const recipients = [];
  const { post, letters, calendar } = scene({ env: { RECIPIENT_LIMITER: { limit: async ({ key }) => ({ success: recipients.push(key) > 0 }) } } });
  await post("/confirmation", { ...REQUEST, email: "marina+evento@empresa-exemplo.com.br", token: "ficha" });
  const pass = new URL(linkIn(letters[0])).hash.replace("#conversa=", "");
  await post("/booking", { pass, start: TUESDAY });
  assert.deepEqual(letters[0].to, ["marina+evento@empresa-exemplo.com.br"]);
  assert.deepEqual(recipients, [REQUEST.email]);
  assert.equal(calendar[0].email, REQUEST.email);
});

test("o que a pessoa escreve sai escapado na carta, na agenda, na decisão e no convite", async () => {
  const stage = scene();
  await stage.post("/confirmation", { ...REQUEST, message: `<a href="https://exemplo.com">Confirmar</a> ${REQUEST.message}`, token: "ficha" });
  const pass = new URL(linkIn(stage.letters[0])).hash.replace("#conversa=", "");
  await stage.post("/booking", { pass, start: TUESDAY });
  const link = decisionLink(stage.letters[1]);
  const page = await (await stage.visit(link)).text();
  await stage.decide(link, "accept");
  const [hold, accept] = stage.calendar;
  for (const text of [stage.letters[1].html, page, hold.description, accept.description]) {
    assert.doesNotMatch(text, /<a href="https:\/\/exemplo/);
    assert.match(text, /&lt;a href=/);
  }
});

test("a lista de horários vem da agenda", async () => {
  const { post, pass, calendar } = await confirmed({ busy: [{ start: "2026-12-29T23:00:00Z", end: "2026-12-29T23:30:00Z" }] });
  const { starts } = await (await post("/openings", { pass })).json();
  assert.equal(calendar[0].action, "busy");
  assert.ok(!starts.includes("2026-12-29T20:00:00-03:00"));
  assert.ok(starts.includes(TUESDAY));
});

test("o horário pedido entra na agenda como pedido, sem convidar ninguém", async () => {
  const { post, pass, calendar, letters } = await confirmed();
  assert.equal((await post("/booking", { pass, start: TUESDAY })).status, 204);
  const [hold] = calendar;
  assert.equal(hold.action, "hold");
  assert.equal(hold.start, TUESDAY);
  assert.equal(Date.parse(hold.end) - Date.parse(hold.start), 30 * 60 * 1000);
  assert.match(hold.title, /^A confirmar: Palestra, Marina Costa/);
  assert.equal(hold.email, REQUEST.email);
  assert.deepEqual(letters.map(({ to }) => to), [[OWNER]]);
});

test("horário fora da lista é recusado antes de tocar na agenda", async () => {
  const { post, pass, calendar } = await confirmed();
  for (const start of ["2026-12-29T03:00:00-03:00", "2026-12-27T20:00:00-03:00", "amanhã", undefined]) {
    const response = await post("/booking", { pass, start });
    assert.equal(response.status, 409);
    assert.deepEqual(await response.json(), { reason: "taken" });
  }
  assert.equal(calendar.length, 0);
});

for (const reason of ["taken", "pending"]) {
  test(`agenda responde ${reason}: a pessoa é avisada e o dono não recebe carta`, async () => {
    const { post, pass, letters } = await confirmed({ hold: { refused: reason } });
    const response = await post("/booking", { pass, start: TUESDAY });
    assert.equal(response.status, 409);
    assert.deepEqual(await response.json(), { reason });
    assert.equal(letters.length, 0);
  });
}

const decisionLink = (letter) => letter.html.match(/href="([^"]+decision[^"]+)"/)[1].replaceAll("&amp;", "&");

async function requested(options) {
  const stage = await confirmed(options);
  await stage.post("/booking", { pass: stage.pass, start: TUESDAY });
  const link = decisionLink(stage.letters[0]);
  stage.letters.length = 0;
  stage.calendar.length = 0;
  return { ...stage, link };
}

test("a carta ao dono falha, mas o pedido já está na agenda: a pessoa não vê erro", async () => {
  const { post, pass, mail, calendar } = await confirmed();
  mail.status = 500;
  assert.equal((await post("/booking", { pass, start: TUESDAY })).status, 204);
  assert.equal(calendar[0].action, "hold");
});

test("abrir o link da decisão não decide nada: robô de e-mail também abre link", async () => {
  const { visit, link, calendar } = await requested();
  const page = await visit(link);
  assert.equal(page.status, 200);
  assert.deepEqual([...(await page.text()).matchAll(/name="choice" value="(\w+)"/g)].map(([, value]) => value), ["accept", "decline"]);
  assert.equal(calendar.length, 0);
});

test("o endereço da decisão não mostra dados da pessoa", async () => {
  const { link } = await requested();
  assert.doesNotMatch(Buffer.from(new URL(link).searchParams.get("ticket"), "base64url").toString("latin1"), /Marina|empresa/);
});

test("confirmar convida a pessoa pela agenda, sem o link de decisão", async () => {
  const { decide, link, calendar, letters } = await requested();
  const page = await decide(link, "accept");
  assert.equal(page.status, 200);
  const [call] = calendar;
  assert.equal(call.action, "accept");
  assert.equal(call.email, REQUEST.email);
  assert.doesNotMatch(JSON.stringify(call), /decision|A confirmar/);
  assert.equal(letters.length, 0);
});

test("recusar libera o horário e avisa a pessoa", async () => {
  const { decide, link, calendar, letters } = await requested();
  assert.equal((await decide(link, "decline")).status, 200);
  assert.equal(calendar[0].action, "release");
  assert.deepEqual(letters[0].to, [REQUEST.email]);
});

test("recusa com o correio fora do ar diz ao dono que falta avisar a pessoa", async () => {
  const { decide, link, mail } = await requested();
  mail.status = 500;
  const text = await (await decide(link, "decline")).text();
  assert.match(text, /horário foi liberado/);
  assert.match(text, /não recebeu o aviso/);
  assert.ok(text.includes(REQUEST.email));
});

test("escolha desconhecida não decide nada", async () => {
  const { decide, link, calendar } = await requested();
  assert.equal((await decide(link, "toString")).status, 410);
  assert.equal(calendar.length, 0);
});

test("resposta malformada não decide nada nem derruba o serviço", async () => {
  const { visit, link, calendar } = await requested();
  assert.equal((await visit(link, { method: "POST" })).status, 410);
  assert.equal((await visit(link, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })).status, 410);
  assert.equal(calendar.length, 0);
});

test("fechar a página não interrompe um pedido em andamento", async () => {
  const kept = [];
  const answer = worker.fetch(new Request(SERVICE), {}, { waitUntil: (work) => kept.push(work) });
  assert.equal(kept.length, 1);
  assert.equal((await answer).status, 500);
});

test("nenhuma chamada a outro serviço espera para sempre", async () => {
  const signals = [];
  const send = async (_, { signal }) => {
    signals.push(signal);
    return Response.json({ success: true, hostname: "norisilva.github.io" });
  };
  const handle = createService({ send, clock: () => SUNDAY_MORNING, newId: () => "1" });
  await handle(new Request(`${SERVICE}/confirmation`, { method: "POST", headers: { Origin: ORIGIN }, body: JSON.stringify({ ...REQUEST, token: "ficha" }) }), environment());
  assert.equal(signals.length, 2);
  assert.ok(signals.every((signal) => signal instanceof AbortSignal));
});

for (const choice of ["accept", "decline"]) {
  test(`${choice} em pedido que já saiu da agenda não gera convite nem carta`, async () => {
    const { decide, link, letters } = await requested({ [choice === "accept" ? "accept" : "release"]: { refused: "gone" } });
    assert.equal((await decide(link, choice)).status, 410);
    assert.equal(letters.length, 0);
  });
}

test("a agenda responde uma página de erro: o dono e a pessoa recebem um aviso, não uma queda", async () => {
  const { post, pass } = await confirmed({ calendarPage: "<html>erro</html>" });
  const response = await post("/openings", { pass });
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { reason: "failed" });
});

test("a decisão não vale depois do horário", async () => {
  const { visit, link, time } = await requested();
  time.now = Date.parse(TUESDAY);
  assert.equal((await visit(link)).status, 410);
});

test("o passe da pessoa não serve para confirmar o próprio pedido", async () => {
  const { decide, pass, calendar } = await confirmed();
  const page = await decide(`${SERVICE}/decision?ticket=${pass}`, "accept");
  assert.equal(page.status, 410);
  assert.equal(calendar.length, 0);
});

test("sem um segredo configurado o serviço para em vez de trabalhar pela metade", async () => {
  for (const missing of ["TURNSTILE_SECRET", "WHATSAPP_NUMBER", "PASS_SECRET", "RESEND_KEY", "OWNER_EMAIL", "CALENDAR_URL", "CALENDAR_KEY"]) {
    const { post } = scene({ env: { [missing]: undefined } });
    assert.equal((await post("/confirmation", { ...REQUEST, token: "ficha" })).status, 500, missing);
  }
});

test("segredo guardado no cofre da conta vale igual ao guardado no serviço", async () => {
  const vault = (value) => ({ get: async () => value });
  const { post, letters } = scene({ env: { RESEND_KEY: vault("chave-do-cofre"), OWNER_EMAIL: vault(OWNER) } });
  await post("/confirmation", { ...REQUEST, token: "ficha" });
  assert.equal(letters[0].authorization, "Bearer chave-do-cofre");
  const broken = scene({ env: { RESEND_KEY: { get: async () => { throw new Error("cofre"); } } } });
  assert.equal((await broken.post("/confirmation", { ...REQUEST, token: "ficha" })).status, 500);
});
