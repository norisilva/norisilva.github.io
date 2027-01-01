import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { createHash } from "node:crypto";
import { createService } from "../cloudflare/conversation/worker.js";
import { EVOLUTIONARY_ARCHITECTURE as ITEM } from "../content/repositories.mjs";
import { chromePath, startChrome } from "../tools/chrome.mjs";
import { packageSql } from "../tools/copies/sql.mjs";
import { createKey } from "../tools/copies/signature.mjs";
import { accessDatabase } from "./access-database.mjs";
import { openStage, serveSite, settingsFor } from "./service-site.mjs";

const PHONE = { width: 390, height: 844 };
const PATIENCE_MS = 10000;
const MINUTE = 60 * 1000;
const PERSON = { name: "Ana Exemplo", company: "Empresa Exemplo", email: "ana@empresa-exemplo.com.br" };
const REASON = "Meu time tem 12 serviços e as camadas vêm se misturando.";
const ANSWERS = { kalmetra: { stream: ["weekly"], late: ["play"], use: ["study"] }, [ITEM]: { java: ["starting", "project"], rule: ["exception"], use: ["study", "product"] } };
const JAVA = `package exemplo;\n\n@Teste\nclass Regra {\n\n    static final String NOME = "<b>dominio</b>"; // nota\n${"    void passo() {}\n".repeat(60)}}\n`;
const FILES = [
  ["src/test/java/br/exemplo/arquitetura/Regra.java", "As regras", "Comece por aqui.", JAVA],
  ["src/test/java/br/exemplo/arquitetura/Congelamento.java", "As regras", "O legado.", "class Congelamento {}\n"],
  ["AGENTS.md", "A decisão", "Os limites.", "# Limites\n"],
  ...Array.from({ length: 12 }, (_, index) => [`src/Extra${index}.java`, "Extras", "Nota.", `class Extra${index} {}\n`]),
];

const PLAN = { place: "No time de pagamentos, com quatro agentes.", change: "A guarda de commit, com os números das nossas histórias." };
const EMPTY_ZIP = Buffer.concat([Buffer.from([0x50, 0x4b, 5, 6]), Buffer.alloc(18)]);
const { secret: COPY_KEY } = await createKey();

function publishedDatabase() {
  const database = accessDatabase();
  FILES.forEach(([path, section, note, text], position) => database.prepare("INSERT INTO files VALUES (?, ?, ?, ?, ?, ?)").bind(ITEM, position, path, JSON.stringify({ pt: section, en: section }), JSON.stringify({ pt: note, en: note }), text).run());
  database.execute(packageSql(ITEM, { version: "v1.0.0", hash: createHash("sha256").update(EMPTY_ZIP).digest("hex"), zip: EMPTY_ZIP }));
  return database;
}

function fakeProviders() {
  const world = { letters: [], isDown: false, now: Date.now() };
  const send = async (url, init) => {
    if (url.includes("turnstile")) return Response.json({ success: true, hostname: "localhost" });
    world.letters.push(JSON.parse(init.body));
    return Response.json({});
  };
  return { world, service: createService({ send, clock: () => world.now, newId: () => crypto.randomUUID() }) };
}

const linkIn = (letter) => letter.html.match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&");

describe("o acesso na tela, com o Chrome", { skip: !chromePath && "Chrome não encontrado", concurrency: 4 }, () => {
  let chrome;
  const servers = [];

  before(async () => {
    chrome = await startChrome();
  });

  after(async () => {
    await chrome.close();
    for (const server of servers) server.close();
  });

  async function stage() {
    const { world, service } = fakeProviders();
    const database = publishedDatabase();
    const settings = { ACCESS_ANSWERS: JSON.stringify(ANSWERS), ACCESS_DB: database, COPY_KEY, READER_LIMITER: { limit: async () => ({ success: !world.isCrowded }) } };
    const { server, origin } = await serveSite({ world, service, settings });
    servers.push(server);
    const environment = { ...settingsFor(origin), ...settings };
    const post = (path, body) => service(new Request(`${origin}${path}`, { method: "POST", headers: { Origin: origin }, body: JSON.stringify(body) }), environment);
    const choose = (link, choice) => service(new Request(link, { method: "POST", body: new URLSearchParams({ choice }) }), environment);
    const openRequest = (address = `${origin}/acesso/`, screen) => openStage(chrome, address, { screen, patience: PATIENCE_MS, ready: "[data-request][data-busy]" });
    const openReader = async (address, screen) => {
      const page = await openStage(chrome, address, { screen, patience: PATIENCE_MS, ready: '[data-reader][data-busy="false"]' });
      const isShowing = (name) => page.until(`document.querySelector('[data-screen="${name}"]').hidden === false`);
      const isReading = (name) => page.until(`document.querySelector("[data-file]")?.textContent === "${name}" && document.querySelector("[data-reader]").dataset.busy === "false"`);
      return { ...page, isShowing, isReading };
    };

    async function grant() {
      await post("/access/confirmation", { ...PERSON, language: "pt", item: ITEM, answers: { java: "starting", rule: "exception", use: "study" }, reason: REASON, agreed: true, token: "ficha" });
      await post("/access/request", { pass: linkIn(world.letters.at(-1)).split("#pedido=")[1] });
      const [notice, welcome] = world.letters.slice(-2);
      return { reader: linkIn(welcome), log: linkIn(notice) };
    }

    async function issue() {
      await post("/access/confirmation", { ...PERSON, ...PLAN, language: "pt", mode: "use", item: ITEM, agreed: true, token: "ficha" });
      await post("/access/request", { pass: linkIn(world.letters.at(-1)).split("#pedido=")[1] });
      await choose(linkIn(world.letters.at(-1)), "accept");
      return linkIn(world.letters.at(-2));
    }

    const openCopy = (address) => openStage(chrome, address, { patience: PATIENCE_MS, ready: '[data-copy][data-busy="false"]' });

    return { world, database, origin, choose, openRequest, openReader, grant, issue, openCopy };
  }

  async function answer(page, { java, rule, use }) {
    await page.isAt(`repository/${ITEM}`);
    await page.click(`[data-step="repository/${ITEM}"] [data-go="affinity"]`);
    const form = `[data-step="affinity/${ITEM}"]`;
    for (const [name, value] of Object.entries({ java, rule, use })) await page.click(`${form} [name="${name}"][value="${value}"]`);
    await page.click(`${form} [type="submit"]`);
  }

  test("do repositório ao leitor aberto, na hora", async () => {
    const { world, openRequest } = await stage();
    const page = await openRequest();
    await page.isAt("choice");
    await page.click(`[data-step="choice"] [href="#${ITEM}"]`);
    await answer(page, { java: "starting", rule: "exception", use: "study" });
    await page.isAt("reason");
    await page.fill({ reason: REASON });
    await page.click('[data-step="reason"] [type="submit"]');
    assert.equal(await page.run(() => document.querySelector('[data-step="reason"]').hidden), false);
    await page.click('[name="agreed"]');
    await page.click('[data-step="reason"] [type="submit"]');
    await page.isAt("person");
    await page.fill(PERSON);
    await page.press("enter");
    await page.isAt("inbox");
    const confirmed = await openRequest(linkIn(world.letters[0]));
    await confirmed.isAt("review");
    assert.equal(world.letters.length, 1);
    assert.equal(await confirmed.run(() => location.hash), "");
    assert.deepEqual(await confirmed.run(() => [...document.querySelectorAll("[data-summary]")].filter((place) => place.offsetHeight > 0).map((place) => place.textContent)), ["Arquitetura evolutiva na prática", REASON, "Ana Exemplo, Empresa Exemplo", PERSON.email]);
    await confirmed.click('[data-step="review"] [type="submit"]');
    await confirmed.isAt("opened");
    assert.equal(world.letters.length, 3);
    await confirmed.click("[data-reader-link]");
    await confirmed.until('location.pathname === "/leitor/" && document.querySelector(\'[data-screen="entrance"]\')?.hidden === false');
  });

  test("texto sem sentido para na própria etapa, com aviso", async () => {
    const { openRequest, origin, world } = await stage();
    const page = await openRequest(`${origin}/acesso/#${ITEM}`);
    await answer(page, { java: "starting", rule: "exception", use: "study" });
    await page.isAt("reason");
    await page.fill({ reason: "asdf asdf asdf asdf asdf asdf" });
    await page.click('[name="agreed"]');
    await page.click('[data-step="reason"] [type="submit"]');
    await page.until('document.querySelector(\'[data-step="reason"] [data-status]\').textContent');
    assert.match(await page.notice(), /palavras/);
    await page.fill({ reason: REASON });
    await page.click('[data-step="reason"] [type="submit"]');
    await page.isAt("person");
    await page.fill({ ...PERSON, name: "asdfgh" });
    await page.press("enter");
    await page.until('document.querySelector(\'[data-step="person"] [data-status]\').textContent');
    assert.match(await page.notice(), /palavras/);
    assert.equal(world.letters.length, 0);
  });

  test("o captcha aparece com os campos, e sem ele o pedido não segue", async () => {
    const { openRequest, origin, world } = await stage();
    const page = await openRequest(`${origin}/acesso/#${ITEM}`);
    await page.run(() => {
      window.isCaptchaHard = true;
    });
    await answer(page, { java: "starting", rule: "exception", use: "study" });
    await page.isAt("reason");
    await page.fill({ reason: REASON });
    await page.click('[name="agreed"]');
    await page.click('[data-step="reason"] [type="submit"]');
    await page.isAt("person");
    await page.until('document.querySelector("[data-challenge]").dataset.appearance === "always"');
    await page.fill(PERSON);
    await page.press("enter");
    await page.until('document.querySelector(\'[data-step="person"] [data-status]\').textContent');
    assert.match(await page.notice(), /verificação/);
    assert.equal(world.letters.length, 0);
    await page.run(() => {
      window.isCaptchaHard = false;
    });
    await page.click('[data-step="person"] [type="submit"]');
    await page.isAt("inbox");
  });

  test("usar de verdade: do repositório ao pedido, sem perguntas", async () => {
    const { world, openRequest, origin } = await stage();
    const page = await openRequest(`${origin}/acesso/#${ITEM}`);
    await page.isAt(`repository/${ITEM}`);
    await page.click(`[data-step="repository/${ITEM}"] [data-go="plan"]`);
    await page.isAt("plan");
    assert.deepEqual(await page.run(() => [...document.querySelectorAll("[data-trail] span")].map((label) => label.textContent)), ["Repositório", "Caminho", "Plano de uso", "Você"]);
    await page.fill(PLAN);
    await page.click('[data-step="plan"] [name="agreed"]');
    await page.click('[data-step="plan"] [type="submit"]');
    await page.isAt("person");
    await page.click('[data-step="person"] [data-go]');
    await page.isAt("plan");
    await page.click('[data-step="plan"] [type="submit"]');
    await page.isAt("person");
    await page.fill(PERSON);
    await page.press("enter");
    await page.isAt("inbox");
    const confirmed = await openRequest(linkIn(world.letters[0]));
    await confirmed.isAt("review");
    assert.deepEqual(await confirmed.run(() => [...document.querySelectorAll("[data-summary]")].filter((place) => place.offsetHeight > 0).map((place) => place.textContent)), ["Arquitetura evolutiva na prática", PLAN.place, PLAN.change, "Ana Exemplo, Empresa Exemplo", PERSON.email]);
    await confirmed.click('[data-step="review"] [type="submit"]');
    await confirmed.isAt("sent");
  });

  test("quem responde que vai usar em produto passa para o plano de uso", async () => {
    const { openRequest, origin } = await stage();
    const page = await openRequest(`${origin}/acesso/#${ITEM}`);
    await answer(page, { java: "starting", rule: "exception", use: "product" });
    await page.isAt("plan");
    await page.click('[data-step="plan"] [data-go="repository"]');
    await page.click(`[data-step="repository/${ITEM}"] [data-go="affinity"]`);
    assert.equal(await page.run(() => document.querySelectorAll("[data-trail] span")[1].textContent), "Afinidade");
  });

  test("no projeto com instalação pública, a resposta sobre produto segue as perguntas", async () => {
    const { openRequest, origin } = await stage();
    const page = await openRequest(`${origin}/acesso/#kalmetra`);
    await page.isAt("repository/kalmetra");
    await page.click('[data-step="repository/kalmetra"] [data-go="affinity"]');
    for (const choice of ["stream", "late"]) await page.click(`[data-step="affinity/kalmetra"] [name="${choice}"]`);
    await page.click('[data-step="affinity/kalmetra"] [value="product"]');
    await page.click('[data-step="affinity/kalmetra"] [type="submit"]');
    await page.isAt("reason");
  });

  test("a cópia mostra o registro, confere a assinatura e baixa com o registro dentro", async () => {
    const { issue, openCopy, origin } = await stage();
    const page = await openCopy(await issue());
    await page.isAt("record");
    assert.deepEqual(await page.run(() => [location.hash, localStorage.length, document.querySelector('[data-step="record"] h2').textContent]), ["", 0, "Arquitetura evolutiva na prática, cópia nº 0001"]);
    assert.match(await page.run(() => document.querySelector("[data-signature]").textContent), /^Confere/);
    await page.run(() => {
      URL.createObjectURL = (blob) => {
        window.saved = blob;
        return "#";
      };
      HTMLAnchorElement.prototype.click = function click() {
        window.savedName = this.download;
      };
    });
    await page.click('[data-press="download"]');
    await page.until("window.savedName");
    const [name, content] = await page.run(async () => [window.savedName, await window.saved.text()]);
    assert.equal(name, `${ITEM}-0001.zip`);
    for (const expected of [`${ITEM}/REGISTRO.json`, '"company": "Empresa Exemplo"', '"signature"']) assert.ok(content.includes(expected), expected);
    assert.ok(!content.includes(PERSON.email));
    await (await openCopy(`${origin}/copia/`)).isAt("ended");
  });

  test("link da cópia vencido explica, e serviço fora do ar deixa tentar de novo", async () => {
    const { issue, openCopy, world } = await stage();
    const address = await issue();
    world.isDown = true;
    const page = await openCopy(address);
    await page.isAt("failed");
    world.isDown = false;
    await page.click('[data-press="retry"]');
    await page.isAt("record");
    world.now += 8 * 24 * 60 * MINUTE;
    await page.click('[data-press="download"]');
    await page.isAt("ended");
  });

  test("sem afinidade, a tela mostra outros caminhos", async () => {
    const { openRequest, origin } = await stage();
    const page = await openRequest(`${origin}/acesso/#${ITEM}`);
    await answer(page, { java: "weekly", rule: "disable", use: "study" });
    await page.isAt("unfit");
    assert.equal(await page.run(() => document.activeElement.textContent), "Este repositório ainda não é o melhor começo");
    assert.deepEqual(await page.run(() => [...document.querySelectorAll("[data-base]")].filter((base) => !base.hidden).map((base) => base.dataset.base)), [ITEM]);
    await page.click('[data-step="unfit"] .pick:last-child');
    await page.isAt("choice");
  });

  test("o link de cada projeto abre o próprio repositório, e voltar leva à escolha", async () => {
    const { openRequest, origin } = await stage();
    const page = await openRequest(`${origin}/acesso/#kalmetra`);
    await page.isAt("repository/kalmetra");
    await page.click('[data-step="repository/kalmetra"] [href="#repositorios"]');
    await page.isAt("choice");
    await page.click('[href="#tychoscope"]');
    await page.isAt("repository/tychoscope");
    await page.run(() => history.back());
    await page.isAt("choice");
    const unknown = await openRequest(`${origin}/acesso/#outro`);
    await unknown.isAt("choice");
  });

  test("pular para o conteúdo não perde o passo, e o motivo não passa de um repositório para outro", async () => {
    const { openRequest, origin } = await stage();
    const page = await openRequest(`${origin}/acesso/#${ITEM}`);
    await answer(page, { java: "starting", rule: "exception", use: "study" });
    await page.isAt("reason");
    await page.fill({ reason: REASON });
    await page.run(() => document.querySelector(".skip").click());
    await page.until('location.hash === "#principal"');
    await page.run(() => new Promise((resolve) => setTimeout(resolve, 50)));
    await page.isAt("reason");
    await page.run(() => location.assign("#kalmetra"));
    await page.isAt("repository/kalmetra");
    assert.equal(await page.run(() => document.querySelector('[name="reason"]').value), "");
  });

  test("clique na lista com uma chamada em andamento não troca o endereço", async () => {
    const { openRequest, origin } = await stage();
    const page = await openRequest(`${origin}/acesso/`);
    const address = await page.run(() => {
      document.querySelector("[data-request]").dataset.busy = true;
      document.querySelector('[href="#kalmetra"]').click();
      return location.hash;
    });
    assert.equal(address, "");
  });

  test("no cartão com dois links, cada um recebe o próprio clique", async () => {
    const { origin } = await stage();
    const page = await openStage(chrome, `${origin}/`, { patience: PATIENCE_MS, ready: ".card--link .more--site" });
    const reached = await page.run(() => {
      const site = document.querySelector(".card--link .more--site");
      site.scrollIntoView({ block: "center", behavior: "instant" });
      return [site, site.parentElement.querySelector(".more:not(.more--site)")].map((link) => {
        const { left, top, width, height } = link.getBoundingClientRect();
        return document.elementFromPoint(left + width / 2, top + height / 2).closest("a") === link;
      });
    });
    assert.deepEqual(reached, [true, true]);
  });

  test("link vencido volta ao começo com aviso", async () => {
    const { openRequest, origin } = await stage();
    const page = await openRequest(`${origin}/acesso/#pedido=forjado`);
    await page.until('document.querySelector(\'[data-step="choice"] [data-status]\').textContent');
    assert.match(await page.notice(), /venceu/);
  });

  test("no computador, entrar abre o primeiro arquivo, e nada é registrado antes", async () => {
    const { openReader, grant, database } = await stage();
    const page = await openReader((await grant()).reader);
    await page.isShowing("entrance");
    assert.equal(database.rows("openings").length, 0);
    assert.equal(await page.run(() => location.hash), "");
    await page.click('[data-press="enter"]');
    await page.isReading("Regra.java");
    assert.deepEqual(await page.run(() => [document.activeElement.id, document.querySelector("[data-folder]").textContent, document.querySelector("[data-position]").textContent, document.querySelector("[data-note]").textContent]), ["arquivo-titulo", "src/test/java/…/arquitetura/", "1 de 15", "Comece por aqui."]);
    assert.equal(await page.run(() => [...document.querySelectorAll(".line-code")].map((line) => line.textContent).join("\n")), JAVA.trimEnd());
    assert.equal(await page.run(() => document.querySelectorAll("[data-text] b").length), 0);
    const [scrolled, gap] = await page.run(() => {
      const code = document.querySelector("[data-code]");
      return [code.scrollTop, document.querySelector(".line").getBoundingClientRect().top - code.getBoundingClientRect().top];
    });
    assert.ok(scrolled === 0 && gap > 0 && gap < 30, `rolagem ${scrolled}, primeira linha a ${gap}px`);
    assert.equal(await page.run(() => document.querySelectorAll('.line-number:not([aria-hidden="true"])').length), 0);
    assert.equal(database.rows("openings").length, 1);
  });

  test("próximo, roteiro e recarregar mantêm o ponto da leitura", async () => {
    const { openReader, grant } = await stage();
    const page = await openReader((await grant()).reader);
    await page.click('[data-press="enter"]');
    await page.isReading("Regra.java");
    await page.click('[data-press="next"]');
    await page.isReading("Congelamento.java");
    await page.click('[data-index="2"]');
    await page.isReading("AGENTS.md");
    assert.deepEqual(await page.run(() => [...document.querySelectorAll(".group")].map((group) => group.dataset.state)), ["done", "now", "next"]);
    await page.run(() => location.reload());
    await page.isReading("AGENTS.md");
  });

  test("o passe fica só na aba", async () => {
    const { openReader, grant, origin } = await stage();
    const page = await openReader((await grant()).reader);
    await page.isShowing("entrance");
    assert.equal(await page.run(() => localStorage.length), 0);
    const other = await openReader(`${origin}/leitor/`);
    await other.isShowing("ended");
  });

  test("acesso encerrado no meio da leitura corta o próximo arquivo", async () => {
    const { openReader, grant, choose } = await stage();
    const { reader, log } = await grant();
    const page = await openReader(reader);
    await page.click('[data-press="enter"]');
    await page.isReading("Regra.java");
    await choose(log, "end");
    await page.click('[data-press="next"]');
    await page.isShowing("ended");
    assert.equal(await page.run(() => document.activeElement.textContent), "Este acesso terminou");
  });

  test("o décimo terceiro arquivo do minuto pede uma pausa, e a leitura volta no mesmo ponto", async () => {
    const { openReader, grant, world } = await stage();
    const page = await openReader((await grant()).reader);
    await page.click('[data-press="enter"]');
    await page.isReading("Regra.java");
    for (let index = 1; index < 12; index += 1) {
      await page.run((next) => document.querySelector(`[data-index="${next}"]`).click(), index);
      await page.until(`document.querySelector("[data-position]").textContent === "${index + 1} de 15" && document.querySelector("[data-reader]").dataset.busy === "false"`);
    }
    await page.click('[data-press="next"]');
    await page.isShowing("pause");
    await page.click('[data-press="resume"]');
    await page.isShowing("workspace");
    assert.equal(await page.run(() => document.querySelector("[data-file]").textContent), "Extra8.java");
    world.now += MINUTE;
    await page.click('[data-press="next"]');
    await page.isReading("Extra9.java");
  });

  test("serviço fora do ar: o aviso aparece e o botão tenta de novo", async () => {
    const { openReader, grant, world } = await stage();
    const page = await openReader((await grant()).reader);
    world.isDown = true;
    await page.click('[data-press="enter"]');
    await page.until('document.querySelector(\'[data-screen="entrance"] [data-status]\').textContent');
    world.isDown = false;
    await page.click('[data-press="enter"]');
    await page.isReading("Regra.java");
  });

  test("serviço fora do ar na chegada: a tela explica, e o botão abre o leitor quando ele volta", async () => {
    const { openReader, grant, world } = await stage();
    const { reader } = await grant();
    world.isDown = true;
    const page = await openReader(reader);
    await page.isShowing("failed");
    world.isDown = false;
    await page.click('[data-press="retry"]');
    await page.isShowing("entrance");
  });

  test("pausa antes de o roteiro carregar: voltar busca o roteiro", async () => {
    const { openReader, grant, world } = await stage();
    const page = await openReader((await grant()).reader);
    world.isCrowded = true;
    await page.click('[data-press="enter"]');
    await page.isShowing("pause");
    world.isCrowded = false;
    await page.click('[data-press="resume"]');
    await page.isShowing("entrance");
    await page.click('[data-press="enter"]');
    await page.isReading("Regra.java");
  });

  test("arquivo aberto em tela larga volta ao roteiro sem sair do leitor", async () => {
    const { openReader, grant } = await stage();
    const page = await openReader((await grant()).reader);
    await page.click('[data-press="enter"]');
    await page.isReading("Regra.java");
    await page.run(() => document.querySelector('[data-press="route"]').click());
    await page.until('document.querySelector("[data-screen=workspace]").dataset.view === "route"');
    assert.equal(await page.run(() => location.pathname), "/leitor/");
  });

  test("no celular, o roteiro vem primeiro, o arquivo abre por cima e voltar leva ao roteiro", async () => {
    const { openReader, grant, database } = await stage();
    const page = await openReader((await grant()).reader, PHONE);
    await page.click('[data-press="enter"]');
    await page.isShowing("workspace");
    const isVisible = (selector) => page.run((name) => document.querySelector(name).offsetHeight > 0, selector);
    assert.deepEqual([await isVisible("[data-route]"), await isVisible("[data-code]")], [true, false]);
    assert.equal(database.rows("openings").length, 0);
    await page.click('[data-index="0"]');
    await page.isReading("Regra.java");
    assert.deepEqual([await isVisible("[data-route]"), await isVisible("[data-code]")], [false, true]);
    assert.deepEqual(await page.run(() => [document.documentElement, document.querySelector("[data-code]")].map((area) => area.scrollWidth > area.clientWidth)), [false, false]);
    await page.click('[data-press="route"]');
    await page.until('document.querySelector("[data-route]").offsetHeight > 0');
    assert.equal(await page.run(() => document.activeElement.id), "roteiro-titulo");
  });

  test("copiar, arrastar, selecionar e imprimir não levam o código", async () => {
    const { openReader, grant } = await stage();
    const page = await openReader((await grant()).reader);
    await page.click('[data-press="enter"]');
    await page.isReading("Regra.java");
    const [blocked, selection, prints] = await page.run(() => {
      const code = document.querySelector("[data-code]");
      const isBlocked = (name) => !code.dispatchEvent(new Event(name, { bubbles: true, cancelable: true }));
      const printed = [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]).some((rule) => rule.media?.mediaText === "print" && /\.code \{ display: none/.test(rule.cssText.replace(/\s+/g, " ")));
      return [["copy", "cut", "dragstart"].map(isBlocked), getComputedStyle(code).userSelect, printed];
    });
    assert.deepEqual([blocked, selection, prints], [[true, true, true], "none", true]);
  });
});
