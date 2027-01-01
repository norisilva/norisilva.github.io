import assert from "node:assert/strict";
import { test } from "node:test";
import { eraseExpired } from "../cloudflare/conversation/access/retention.js";
import { openPass, sealPass } from "../cloudflare/conversation/pass.js";
import worker, { createService } from "../cloudflare/conversation/worker.js";
import { EVOLUTIONARY_ARCHITECTURE as ITEM } from "../content/repositories.mjs";
import { accessDatabase, publish } from "./access-database.mjs";

const ORIGIN = "https://norisilva.github.io";
const SERVICE = "https://parceria.example";
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const NOW = Date.parse("2027-01-01T10:00:00-03:00");
const OWNER = "dono@example.org";
const SECRET = "segredo-do-passe";
const ANSWERS = { [ITEM]: { java: ["starting", "project"], rule: ["exception"], use: ["study", "product"] } };
const PATHS = Array.from({ length: 14 }, (_, index) => `src/Arquivo${index}.java`);
const CONVERSATION = { language: "pt", subject: "talk", message: "Semana de tecnologia da empresa, em abril.", name: "Ana Exemplo", company: "Empresa Exemplo", email: "ana@empresa-exemplo.com.br" };

const REQUEST = {
  language: "pt",
  item: ITEM,
  answers: { java: "starting", rule: "exception", use: "contribute" },
  reason: "Meu time tem 12 serviços e as camadas vêm se misturando.",
  agreed: true,
  name: "Ana Exemplo",
  company: "Empresa Exemplo",
  email: "ana@empresa-exemplo.com.br",
};

const freely = () => ({ limit: async () => ({ success: true }) });

function scene({ env } = {}) {
  const world = { now: NOW, letters: [], isMailDown: false, lastId: 0 };
  const database = accessDatabase();
  publish(database, ITEM, PATHS);
  const send = async (url, init) => {
    if (url.includes("turnstile")) return Response.json({ success: new URLSearchParams(init.body).get("response") === "ficha", hostname: "norisilva.github.io" });
    if (!url.includes("resend")) return Response.json({ ok: true, busy: [] });
    if (world.isMailDown) return new Response(null, { status: 500 });
    world.letters.push(JSON.parse(init.body));
    return Response.json({ id: "1" });
  };
  const settings = {
    ALLOWED_ORIGIN: ORIGIN, SENDER: "a", TURNSTILE_SECRET: "b", WHATSAPP_NUMBER: "5500000000000", PASS_SECRET: SECRET, RESEND_KEY: "d", OWNER_EMAIL: OWNER,
    CALENDAR_URL: "https://agenda.example", CALENDAR_KEY: "e", LIMITER: freely(), RECIPIENT_LIMITER: freely(),
    ACCESS_ANSWERS: JSON.stringify(ANSWERS), ACCESS_DB: database, READER_LIMITER: freely(), ...env,
  };
  const handle = createService({ send, clock: () => world.now, newId: () => `id-${(world.lastId += 1)}` });
  const post = (path, body, origin = ORIGIN) => handle(new Request(`${SERVICE}${path}`, { method: "POST", headers: { Origin: origin }, body: JSON.stringify(body) }), settings);
  const visit = (address) => handle(new Request(address), settings);
  const choose = (address, choice) => handle(new Request(address, { method: "POST", body: new URLSearchParams({ choice }) }), settings);
  return { world, database, post, visit, choose };
}

const linkIn = (letter) => letter.html.match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&");
const passIn = (letter) => new URL(linkIn(letter)).hash.split("=")[1];
const seal = (kind, content = {}) => sealPass({ kind, until: NOW + DAY, ...content }, SECRET);

async function confirmed(options) {
  const stage = scene(options);
  assert.equal((await stage.post("/access/confirmation", { ...REQUEST, token: "ficha" })).status, 204);
  return { ...stage, pass: passIn(stage.world.letters.at(-1)) };
}

async function granted(options) {
  const stage = await confirmed(options);
  const response = await stage.post("/access/request", { pass: stage.pass });
  assert.equal(response.status, 200);
  const { reader: address } = await response.json();
  const [notice, welcome] = stage.world.letters.slice(-2);
  const reader = passIn(welcome);
  const open = (path) => stage.post("/reader/file", { pass: reader, path, language: "pt" });
  return { ...stage, address, welcome, notice, reader, log: linkIn(notice), open };
}

test("a afinidade passa com duas de três e é conferida no serviço", async () => {
  const { post } = scene();
  const fits = async (answers) => (await (await post("/access/fit", { item: ITEM, answers })).json()).fits;
  assert.equal(await fits({ java: "starting", rule: "exception", use: "study" }), true);
  assert.equal(await fits({ java: "project", rule: "disable", use: "product" }), true);
  assert.equal(await fits({ java: "weekly", rule: "exception", use: "contribute" }), false);
  assert.equal(await fits({ java: "weekly", rule: "disable", use: "contribute" }), false);
});

test("repositório ou resposta fora da lista é recusado", async () => {
  const { post } = scene();
  for (const body of [{ item: "outro", answers: REQUEST.answers }, { item: "constructor", answers: REQUEST.answers }, { item: ITEM }, { item: ITEM, answers: { ...REQUEST.answers, java: "constructor" } }, { item: ITEM, answers: { java: "starting", rule: "exception" } }]) {
    assert.equal((await post("/access/fit", body)).status, 422);
  }
});

test("o envio confere de novo afinidade, combinado, sentido do que foi escrito, e-mail e captcha", async () => {
  const cases = [
    [{ answers: { java: "weekly", rule: "disable", use: "study" } }, 422, "unfit"],
    [{ agreed: false }, 422, "invalid"],
    [{ agreed: "true" }, 422, "invalid"],
    [{ reason: "Curto" }, 422, "invalid"],
    [{ reason: "asdf asdf asdf asdf asdf asdf" }, 422, "vague"],
    [{ name: "asdfgh" }, 422, "vague"],
    [{ company: "aaaaaa" }, 422, "vague"],
    [{ name: "" }, 422, "invalid"],
    [{ email: "ana@gmail.com" }, 422, "personal"],
    [{ token: "outra" }, 403, "interaction"],
  ];
  for (const [change, status, reason] of cases) {
    const { post, world } = scene();
    const response = await post("/access/confirmation", { ...REQUEST, token: "ficha", ...change });
    assert.deepEqual([response.status, (await response.json()).reason], [status, reason]);
    assert.equal(world.letters.length, 0);
  }
});

test("a confirmação leva à página do pedido, não repete o que a pessoa escreveu e nada chega ao dono", async () => {
  const { world } = await confirmed();
  assert.equal(world.letters.length, 1);
  assert.deepEqual(world.letters[0].to, [REQUEST.email]);
  assert.ok(linkIn(world.letters[0]).startsWith(`${ORIGIN}/acesso/#pedido=`));
  for (const text of [REQUEST.name, REQUEST.company, REQUEST.reason]) assert.ok(!world.letters[0].html.includes(text));
  const english = scene();
  await english.post("/access/confirmation", { ...REQUEST, language: "en", token: "ficha" });
  assert.ok(linkIn(english.world.letters[0]).startsWith(`${ORIGIN}/en/access/#pedido=`));
});

test("abrir o link da confirmação só mostra o resumo, por quatro horas", async () => {
  const { post, pass, world } = await confirmed();
  const { agreed: _agreed, ...summary } = REQUEST;
  assert.deepEqual(await (await post("/access/pass", { pass })).json(), summary);
  assert.equal(world.letters.length, 1);
  world.now += 4 * 60 * MINUTE;
  assert.equal((await post("/access/pass", { pass })).status, 410);
});

test("quem acerta as perguntas e confirma o e-mail lê na hora, sem esperar o dono", async () => {
  const { address, welcome, database, post } = await granted();
  assert.ok(address.startsWith(`${ORIGIN}/leitor/#passe=`));
  assert.equal((await post("/reader/pass", { pass: address.split("=")[1] })).status, 200);
  assert.deepEqual(welcome.to, [REQUEST.email]);
  assert.ok(linkIn(welcome).startsWith(`${ORIGIN}/leitor/#passe=`));
  assert.match(welcome.text, /Olá, Ana\.[\s\S]*Arquitetura evolutiva na prática[\s\S]*8 de janeiro/);
  assert.deepEqual(database.rows("grants").map(({ state, email }) => [state, email]), [["granted", REQUEST.email]]);
});

test("o dono recebe respostas, afinidade, motivo e o link para encerrar", async () => {
  const { notice, log } = await granted();
  assert.deepEqual(notice.to, [OWNER]);
  assert.equal(notice.reply_to, REQUEST.email);
  for (const text of ["2 de 3", "Estou começando", "Abrir exceção permanente", "Contribuir", REQUEST.reason, REQUEST.email]) assert.ok(notice.text.includes(text), text);
  assert.ok(log.startsWith(`${SERVICE}/access/log?ticket=`));
});

test("confirmar de novo devolve o mesmo acesso, com o mesmo prazo e sem carta repetida", async () => {
  const { post, pass, world, database } = await granted();
  world.now += 60 * MINUTE;
  const { reader } = await (await post("/access/request", { pass })).json();
  assert.equal((await (await post("/reader/pass", { pass: reader.split("=")[1] })).json()).until, NOW + 7 * DAY);
  assert.deepEqual([world.letters.length, database.rows("grants").length], [3, 1]);
});

test("dois cliques juntos criam uma liberação só", async () => {
  const { post, pass, world, database } = await confirmed();
  await Promise.all([post("/access/request", { pass }), post("/access/request", { pass })]);
  assert.deepEqual([world.letters.length, database.rows("grants").length], [3, 1]);
});

test("acesso encerrado pelo dono não volta com a mesma confirmação", async () => {
  const { post, pass, choose, log } = await granted();
  await choose(log, "end");
  const response = await post("/access/request", { pass });
  assert.deepEqual([response.status, await response.json()], [403, { reason: "closed" }]);
});

test("quem teve o acesso encerrado não entra de novo com outro pedido, e as outras pessoas entram", async () => {
  const { post, choose, log, world } = await granted();
  await choose(log, "end");
  const enter = async (email) => {
    await post("/access/confirmation", { ...REQUEST, email, token: "ficha" });
    return post("/access/request", { pass: passIn(world.letters.at(-1)) });
  };
  for (const email of [REQUEST.email, "ana+2@empresa-exemplo.com.br"]) assert.deepEqual([(await enter(email)).status], [403], email);
  assert.equal((await enter("bia@empresa-exemplo.com.br")).status, 200);
});

test("se a carta falha, nada fica liberado e a pessoa pode tentar de novo", async () => {
  const { post, pass, world, database } = await confirmed();
  world.isMailDown = true;
  assert.equal((await post("/access/request", { pass })).status, 502);
  assert.deepEqual(database.rows("grants").map(({ state, name, email }) => [state, name, email]), [["asked", null, null]]);
  world.isMailDown = false;
  assert.equal((await post("/access/request", { pass })).status, 200);
});

test("pedido de leitura que já estava na caixa do dono ainda pode ser liberado ou recusado", async () => {
  for (const [choice, state] of [["accept", "granted"], ["decline", "declined"]]) {
    const { choose, visit, database, world } = scene();
    database.execute(`INSERT INTO grants (id, item, state) VALUES ('antigo', '${ITEM}', 'asked')`);
    const decision = `${SERVICE}/access/decision?ticket=${await seal("access-decision", { id: "antigo", request: REQUEST })}`;
    assert.match(await (await visit(decision)).text(), /Liberar[\s\S]*Recusar/);
    assert.equal((await choose(decision, choice)).status, 200);
    assert.equal(database.rows("grants")[0].state, state);
    assert.deepEqual(world.letters.at(-1).to, [REQUEST.email]);
    assert.equal((await choose(decision, "accept")).status, 410);
  }
});

test("a entrada do leitor diz de quem é o acesso e não registra nada", async () => {
  const { post, reader, database } = await granted();
  const answer = await (await post("/reader/pass", { pass: reader })).json();
  assert.deepEqual(answer, { item: ITEM, name: REQUEST.name, email: REQUEST.email, until: NOW + 7 * DAY });
  assert.equal(database.rows("openings").length, 0);
});

test("o roteiro vem na ordem e no idioma da página, sem o texto dos arquivos", async () => {
  const { post, reader } = await granted();
  const { files } = await (await post("/reader/route", { pass: reader, language: "en" })).json();
  assert.deepEqual(files.map(({ path }) => path), PATHS);
  assert.deepEqual(files[0], { path: PATHS[0], section: "The rules", note: `Note on ${PATHS[0]}` });
  assert.equal((await post("/reader/route", { pass: reader, language: "fr" })).status, 422);
});

test("abrir um arquivo entrega o texto e registra a abertura", async () => {
  const { open, database } = await granted();
  const response = await open(PATHS[2]);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await response.json(), { text: `class ${PATHS[2]} {\n}` });
  assert.deepEqual(database.rows("openings").map(({ path, opened_at: at }) => [path, at]), [[PATHS[2], NOW]]);
});

test("caminho que não foi publicado para o item é recusado e não conta", async () => {
  const { open, database } = await granted();
  publish(database, "outro-item", ["Segredo.java"]);
  for (const path of ["Segredo.java", "../pom.xml", "%", "' OR 1=1 --", undefined, 7, { a: 1 }]) assert.equal((await open(path)).status, 404);
  assert.equal(database.rows("openings").length, 0);
});

test("doze arquivos por minuto, e a leitura volta no minuto seguinte", async () => {
  const { open, world } = await granted();
  for (const path of PATHS.slice(0, 12)) assert.equal((await open(path)).status, 200);
  const refused = await open(PATHS[12]);
  assert.deepEqual([refused.status, await refused.json()], [429, { reason: "pause" }]);
  world.now += MINUTE;
  assert.equal((await open(PATHS[12])).status, 200);
});

test("o acesso termina no sétimo dia", async () => {
  const { open, world } = await granted();
  world.now = NOW + 7 * DAY - 1;
  assert.equal((await open(PATHS[0])).status, 200);
  world.now += 1;
  const ended = await open(PATHS[0]);
  assert.deepEqual([ended.status, await ended.json()], [410, { reason: "ended" }]);
});

test("encerrar corta na hora, com a mesma resposta do prazo vencido", async () => {
  const { open, post, visit, choose, log, reader } = await granted();
  await open(PATHS[0]);
  await open(PATHS[0]);
  await open(PATHS[1]);
  const page = await (await visit(log)).text();
  assert.match(page, /Ana Exemplo, Empresa Exemplo[\s\S]*Abriu 2 de 14 arquivos[\s\S]*Arquivo0\.java[\s\S]*2 vezes[\s\S]*Encerrar acesso agora/);
  assert.equal((await open(PATHS[1])).status, 200);
  assert.doesNotMatch(await (await choose(log, "end")).text(), /Encerrar acesso agora/);
  for (const path of ["/reader/pass", "/reader/route", "/reader/file"]) {
    const response = await post(path, { pass: reader, path: PATHS[0], language: "pt" });
    assert.deepEqual([response.status, await response.json()], [410, { reason: "ended" }], path);
  }
});

test("passe de acesso é recusado na conversa, e passe da conversa é recusado no acesso", async () => {
  const { post } = scene();
  for (const kind of ["access-request", "access-decision", "access-log", "reader"]) {
    const pass = await seal(kind, { id: "id-1", request: CONVERSATION });
    for (const path of ["/pass", "/whatsapp", "/openings", "/booking", "/message"]) assert.equal((await post(path, { pass })).status, 410, `${kind} em ${path}`);
  }
  for (const kind of ["conversation", "decision", "access-request", "access-decision", "access-log"]) {
    const pass = await seal(kind, { id: "id-1", request: CONVERSATION });
    for (const path of ["/reader/pass", "/reader/route", "/reader/file"]) assert.equal((await post(path, { pass })).status, 410, `${kind} em ${path}`);
  }
  for (const kind of ["conversation", "decision", "reader", "access-decision", "access-log"]) {
    const pass = await seal(kind, { id: "id-1", request: CONVERSATION });
    for (const path of ["/access/pass", "/access/request"]) assert.equal((await post(path, { pass })).status, 410, `${kind} em ${path}`);
  }
});

test("só o passe de cada página do dono abre a página dele", async () => {
  const { visit, choose, reader, pass } = await granted();
  const others = { "/access/decision": ["access-log", "decision", "reader"], "/access/log": ["access-decision", "decision", "reader"], "/decision": ["access-decision", "access-log", "reader"] };
  for (const [path, kinds] of Object.entries(others)) {
    for (const ticket of [reader, pass, ...(await Promise.all(kinds.map((kind) => seal(kind, { id: "id-1" }))))]) {
      assert.equal((await visit(`${SERVICE}${path}?ticket=${ticket}`)).status, 410);
      assert.equal((await choose(`${SERVICE}${path}?ticket=${ticket}`, "end")).status, 410);
    }
  }
});

for (const [missing, env] of Object.entries({
  "o gabarito": { ACCESS_ANSWERS: undefined },
  "um gabarito legível": { ACCESS_ANSWERS: "{" },
  "um gabarito com listas": { ACCESS_ANSWERS: JSON.stringify({ [ITEM]: { java: "starting" } }) },
  "o banco": { ACCESS_DB: undefined },
  "o limitador do leitor": { READER_LIMITER: undefined },
})) {
  test(`sem ${missing}, o acesso responde desligado e o contato segue`, async () => {
    const { post, visit } = scene({ env });
    for (const path of ["/access/fit", "/access/confirmation", "/access/pass", "/access/request", "/reader/pass", "/reader/route", "/reader/file"]) {
      const response = await post(path, {});
      assert.deepEqual([response.status, await response.json()], [503, { reason: "off" }], path);
    }
    for (const path of ["/access/decision", "/access/log"]) assert.equal((await visit(`${SERVICE}${path}?ticket=a`)).status, 503);
    assert.equal((await post("/whatsapp", { pass: await seal("conversation", { request: CONVERSATION }) })).status, 200);
  });
}

test("banco fora do ar vira recusa sem detalhe", async () => {
  const broken = { prepare: () => ({ bind: () => ({ first: async () => { throw new Error("ana@empresa-exemplo.com.br"); } }) }) };
  const { post, visit } = scene({ env: { ACCESS_DB: broken } });
  const response = await post("/reader/pass", { pass: await seal("reader", { id: "id-1" }) });
  assert.deepEqual([response.status, await response.json()], [502, { reason: "failed" }]);
  assert.equal((await visit(`${SERVICE}/access/log?ticket=${await seal("access-log", { id: "id-1" })}`)).status, 502);
});

test("outro site não usa as rotas do acesso, e o leitor tem limite próprio por endereço de rede", async () => {
  const blocked = { limit: async () => ({ success: false }) };
  const { post } = scene({ env: { LIMITER: blocked } });
  assert.equal((await post("/access/fit", {}, "https://outro.example")).status, 403);
  assert.equal((await post("/access/fit", {})).status, 429);
  assert.equal((await post("/reader/pass", { pass: "a" })).status, 410);
  const crowded = scene({ env: { READER_LIMITER: blocked } });
  assert.deepEqual(await (await crowded.post("/reader/pass", { pass: "a" })).json(), { reason: "pause" });
});

test("o passe do leitor não mostra nome nem e-mail", async () => {
  const { reader } = await granted();
  const content = await openPass(reader, { kind: "reader", secret: SECRET, now: NOW });
  assert.deepEqual(Object.keys(content).sort(), ["id", "kind", "until"]);
});

test("trinta dias depois do prazo, os dados da pessoa e as aberturas somem do banco", async () => {
  const { open, database, world, visit, log } = await granted();
  await open(PATHS[0]);
  const end = NOW + 37 * DAY;
  await eraseExpired(database, end - MINUTE);
  assert.deepEqual([database.rows("grants").length, database.rows("openings").length], [1, 1]);
  world.now = end - MINUTE;
  assert.equal((await visit(log)).status, 200);
  await eraseExpired(database, end);
  assert.deepEqual([database.rows("grants").length, database.rows("openings").length], [0, 0]);
  assert.equal(database.rows("files").length, PATHS.length);
});

test("a exclusão não toca em acesso dentro do prazo nem em pedido sem resposta", async () => {
  const { database, open } = await granted();
  await open(PATHS[0]);
  database.execute("INSERT INTO grants (id, item, state) VALUES ('esperando', 'a', 'asked')");
  await eraseExpired(database, NOW + 8 * DAY);
  assert.deepEqual([database.rows("grants").length, database.rows("openings").length], [2, 1]);
});

test("a tarefa diária apaga mesmo com o acesso desligado, e sem banco não faz nada", async () => {
  const { database } = await granted();
  database.execute("UPDATE grants SET expires_at = 1");
  await worker.scheduled({}, { ACCESS_DB: database });
  assert.equal(database.rows("grants").length, 0);
  await worker.scheduled({}, {});
});
