import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { isAuthentic } from "../assets/js/signature.js";
import { eraseExpired } from "../cloudflare/conversation/access/retention.js";
import { createService } from "../cloudflare/conversation/worker.js";
import { REPOSITORIES } from "../content/repositories.mjs";
import { packageSql } from "../tools/copies/sql.mjs";
import { createKey } from "../tools/copies/signature.mjs";
import { accessDatabase } from "./access-database.mjs";
import { settingsFor } from "./service-site.mjs";

const ORIGIN = "https://norisilva.github.io";
const SERVICE = "https://parceria.example";
const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse("2027-01-01T10:00:00-03:00");
const ITEM = "squad-engine";
const ZIP = Buffer.alloc(700_000, "conteudo do pacote ");
const PACKAGE = { version: "v1.0.0", hash: createHash("sha256").update(ZIP).digest("hex"), zip: ZIP };
const REQUEST = {
  language: "pt", mode: "use", item: ITEM, agreed: true,
  place: "No time de pagamentos, com quatro agentes.",
  change: "A guarda de commit, com os números das nossas histórias.",
  name: "Ana Exemplo", company: "Empresa Exemplo", email: "ana@empresa-exemplo.com.br",
};
const { secret: SECRET, key: KEY } = await createKey();

function scene({ env, packages = [[ITEM, PACKAGE]] } = {}) {
  const world = { now: NOW, letters: [], isMailDown: false, lastId: 0 };
  const database = accessDatabase();
  for (const [item, content] of packages) database.execute(packageSql(item, content));
  const send = async (url, init) => {
    if (url.includes("turnstile")) return Response.json({ success: true, hostname: "norisilva.github.io" });
    if (world.isMailDown) return new Response(null, { status: 500 });
    world.letters.push(JSON.parse(init.body));
    return Response.json({});
  };
  const settings = () => ({ ...settingsFor(ORIGIN), ACCESS_ANSWERS: "{}", ACCESS_DB: database, COPY_KEY: SECRET, ...env });
  const handle = createService({ send, clock: () => world.now, newId: () => `id-${(world.lastId += 1)}` });
  const post = (path, body) => handle(new Request(`${SERVICE}${path}`, { method: "POST", headers: { Origin: ORIGIN }, body: JSON.stringify(body) }), settings());
  const choose = (address, choice) => handle(new Request(address, { method: "POST", body: new URLSearchParams({ choice }) }), settings());
  const visit = (address) => handle(new Request(address), settings());
  return { world, database, post, choose, visit };
}

const linkIn = (letter) => letter.html.match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&");
const passIn = (letter) => new URL(linkIn(letter)).hash.split("=")[1];

async function asked(options) {
  const stage = scene(options);
  assert.equal((await stage.post("/access/confirmation", { ...REQUEST, token: "ficha" })).status, 204);
  const pass = passIn(stage.world.letters.at(-1));
  assert.equal((await stage.post("/access/request", { pass })).status, 204);
  return { ...stage, request: pass, decision: linkIn(stage.world.letters.at(-1)) };
}

async function issued(options) {
  const stage = await asked(options);
  assert.equal((await stage.choose(stage.decision, "accept")).status, 200);
  const [welcome, notice] = stage.world.letters.slice(-2);
  return { ...stage, welcome, notice, pass: passIn(welcome) };
}

test("quem quer usar conta o plano, sem perguntas, e confirma só o que escreveu", async () => {
  const { post, request } = await asked();
  const { agreed: _agreed, ...summary } = REQUEST;
  assert.deepEqual(await (await post("/access/pass", { pass: request })).json(), summary);
});

test("o pedido de uso confere item, plano, licença e e-mail", async () => {
  for (const [change, status] of [[{ item: "outro" }, 422], [{ item: "kalmetra" }, 422], [{ mode: "constructor" }, 422], [{ place: "" }, 422], [{ change: "curto" }, 422], [{ place: "asdf asdf asdf asdf asdf" }, 422], [{ change: "qwpoeiru zmxncb lkjhgf kjhsdf" }, 422], [{ agreed: false }, 422], [{ email: "ana@gmail.com" }, 422]]) {
    const { post, world } = scene();
    assert.equal((await post("/access/confirmation", { ...REQUEST, token: "ficha", ...change })).status, status, JSON.stringify(change));
    assert.equal(world.letters.length, 0);
  }
});

test("sem chave de assinatura ou sem pacote, o pedido de uso responde desligado", async () => {
  for (const options of [{ env: { COPY_KEY: undefined } }, { env: { COPY_KEY: "{}" } }, { packages: [] }]) {
    const response = await scene(options).post("/access/confirmation", { ...REQUEST, token: "ficha" });
    assert.deepEqual([response.status, (await response.json()).reason], [503, "off"]);
  }
});

test("o dono lê o plano na carta e na página, e abrir a página não decide", async () => {
  const { world, visit, decision, database } = await asked();
  const page = await (await visit(decision)).text();
  assert.ok(world.letters.at(-1).subject.includes("Pedido de cópia") && page.includes("Pedido de cópia"));
  for (const text of [REQUEST.place, REQUEST.change, REQUEST.email]) assert.ok(world.letters.at(-1).html.includes(text) && page.includes(text), text);
  assert.equal(database.rows("copies").length, 0);
});

test("liberar registra a cópia, numera e manda o link à pessoa e o registro ao dono", async () => {
  const { database, welcome, notice, choose, decision } = await issued();
  const [copy] = database.rows("copies");
  assert.deepEqual([copy.number, copy.item, copy.name, copy.company, copy.email, copy.version, copy.hash], [1, ITEM, REQUEST.name, REQUEST.company, REQUEST.email, PACKAGE.version, PACKAGE.hash]);
  assert.ok(linkIn(welcome).startsWith(`${ORIGIN}/copia/#copia=`));
  assert.ok(notice.subject.includes("Cópia nº 0001") && notice.to.includes("dono@example.org"));
  assert.equal((await choose(decision, "accept")).status, 410);
  assert.equal(database.rows("copies").length, 1);
});

test("se a carta falha, o dono clica de novo e a mesma cópia segue, com o mesmo número", async () => {
  const { world, database, choose, post, decision } = await asked();
  world.isMailDown = true;
  assert.equal((await choose(decision, "accept")).status, 502);
  world.isMailDown = false;
  world.now += DAY;
  assert.equal((await choose(decision, "accept")).status, 200);
  const [copy, ...others] = database.rows("copies");
  assert.deepEqual([copy.number, copy.expires_at, others.length], [1, world.now + 7 * DAY, 0]);
  assert.equal((await post("/copy/pass", { pass: passIn(world.letters.at(-2)) })).status, 200);
});

test("recusar depois de uma carta que falhou encerra a cópia", async () => {
  const { world, database, choose, decision } = await asked();
  world.isMailDown = true;
  await choose(decision, "accept");
  world.isMailDown = false;
  assert.equal((await choose(decision, "decline")).status, 200);
  assert.equal(database.rows("copies").length, 0);
});

test("sem a chave na hora de liberar, nada é registrado nem enviado", async () => {
  const env = {};
  const { world, database, choose, decision } = await asked({ env });
  const sent = world.letters.length;
  env.COPY_KEY = undefined;
  assert.equal((await choose(decision, "accept")).status, 503);
  assert.deepEqual([database.rows("copies").length, world.letters.length], [0, sent]);
});

test("recusar não registra cópia nem guarda quem pediu", async () => {
  const { database, choose, decision } = await asked();
  assert.equal((await choose(decision, "decline")).status, 200);
  assert.deepEqual([database.rows("copies").length, database.rows("grants")[0].name], [0, null]);
});

test("o registro traz número, projeto, pessoa, licença e impressão do pacote, com assinatura que confere", async () => {
  const { post, pass } = await issued();
  const { record, signature, key } = await (await post("/copy/pass", { pass })).json();
  assert.deepEqual(record, {
    number: 1, project: REPOSITORIES[ITEM].pt.name, author: "Nori Silva", version: PACKAGE.version, license: "Apache-2.0",
    holder: { name: REQUEST.name, company: REQUEST.company }, issuedAt: new Date(NOW).toISOString(), sha256: PACKAGE.hash,
  });
  assert.equal(key, KEY);
  assert.equal(await isAuthentic({ record, signature }, KEY), true);
  assert.equal(await isAuthentic({ record: { ...record, holder: { name: "Outra", company: "Outra" } }, signature }, KEY), false);
});

test("os pedaços, juntos, são o pacote enviado", async () => {
  const { post, pass } = await issued();
  const { parts } = await (await post("/copy/pass", { pass })).json();
  const pieces = [];
  for (let index = 0; index < parts; index += 1) pieces.push(Buffer.from((await (await post("/copy/part", { pass, index })).json()).bytes, "base64"));
  assert.ok(parts > 1 && Buffer.concat(pieces).equals(ZIP));
  for (const index of [parts, -1, 0.5, "0", undefined]) assert.equal((await post("/copy/part", { pass, index })).status, 404, String(index));
});

test("pacote novo não quebra o link de quem já recebeu o anterior", async () => {
  const { post, pass, database } = await issued();
  const next = Buffer.from("pacote novo");
  database.execute(packageSql(ITEM, { version: "v2.0.0", hash: createHash("sha256").update(next).digest("hex"), zip: next }, NOW));
  const { record } = await (await post("/copy/pass", { pass })).json();
  assert.equal(record.version, "v1.0.0");
  assert.equal((await post("/copy/part", { pass, index: 0 })).status, 200);
  database.execute(packageSql(ITEM, { version: "v2.0.0", hash: createHash("sha256").update(next).digest("hex"), zip: next }, NOW + 8 * DAY));
  assert.deepEqual([...new Set(database.rows("package_parts").map(({ hash }) => hash))].length, 1);
});

test("o link da cópia vale sete dias, não abre o leitor, e o registro continua depois da limpeza", async () => {
  const { world, database, post, pass } = await issued();
  assert.equal((await post("/reader/pass", { pass })).status, 410);
  world.now += 7 * DAY;
  assert.equal((await post("/copy/pass", { pass })).status, 410);
  await eraseExpired(database, world.now + 60 * DAY);
  assert.equal(database.rows("copies").length, 1);
});
