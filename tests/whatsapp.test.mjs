import { test } from "node:test";
import assert from "node:assert/strict";
import { createHandler } from "../cloudflare/whatsapp/worker.js";

const ORIGIN = "https://norisilva.github.io";
const env = { ALLOWED_ORIGIN: ORIGIN, TURNSTILE_SECRET: "segredo", WHATSAPP_NUMBER: "5500000000000" };
const approve = async () => Response.json({ success: true, hostname: "norisilva.github.io" });

const request = ({ method = "POST", origin = ORIGIN, body = { token: "ficha" } } = {}) =>
  new Request("https://parceria.example/", {
    method,
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: method === "POST" ? JSON.stringify(body) : undefined,
  });

test("verificação aceita entrega o endereço da conversa", async () => {
  const response = await createHandler(approve)(request(), env);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { url: "https://wa.me/5500000000000" });
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), ORIGIN);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
});

test("a verificação recebe o segredo e a ficha da pessoa", async () => {
  let sent;
  await createHandler(async (url, init) => {
    sent = { url, form: Object.fromEntries(init.body) };
    return approve();
  })(request(), env);
  assert.equal(sent.url, "https://challenges.cloudflare.com/turnstile/v0/siteverify");
  assert.deepEqual(sent.form, { secret: "segredo", response: "ficha" });
});

const refusals = [
  ["outra origem", { origin: "https://exemplo.com" }, approve, 403],
  ["método diferente", { method: "GET" }, approve, 405],
  ["corpo sem ficha", { body: {} }, approve, 400],
  ["robô", {}, async () => Response.json({ success: false }), 403],
  ["ficha de outro site", {}, async () => Response.json({ success: true, hostname: "exemplo.com" }), 403],
  ["serviço fora do ar", {}, async () => { throw new Error("rede"); }, 502],
];

for (const [name, input, verify, status] of refusals) {
  test(`${name}: recusa sem revelar o número`, async () => {
    const response = await createHandler(verify)(request(input), env);
    assert.equal(response.status, status);
    assert.doesNotMatch(await response.text(), /wa\.me|5500000000000/);
  });
}

for (const missing of ["TURNSTILE_SECRET", "WHATSAPP_NUMBER"]) {
  test(`sem ${missing} configurado o serviço avisa a falha em vez de montar um endereço errado`, async () => {
    const response = await createHandler(approve)(request(), { ...env, [missing]: undefined });
    assert.equal(response.status, 500);
    assert.equal(await response.text(), "");
  });
}

for (const wrong of ["0x4AAAAAAAsegredo", "+55 00 00000-0000", "123"]) {
  test(`"${wrong}" no lugar do número não é entregue a ninguém`, async () => {
    const response = await createHandler(approve)(request(), { ...env, WHATSAPP_NUMBER: wrong });
    assert.equal(response.status, 500);
    assert.equal(await response.text(), "");
  });
}

test("consulta prévia do navegador é respondida", async () => {
  const response = await createHandler(approve)(request({ method: "OPTIONS" }), env);
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("Access-Control-Allow-Methods"), "POST");
  assert.equal(response.headers.get("Access-Control-Allow-Headers"), "Content-Type");
});
