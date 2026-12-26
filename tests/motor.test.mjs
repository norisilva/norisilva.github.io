import assert from "node:assert/strict";
import { test } from "node:test";
import { ENGINE } from "../content/engine.mjs";
import { attributeValues, projectFile, read, visibleText } from "./helpers.mjs";

const TEXTS = {
  pt: {
    sections: ["rotas", "submotores", "aviso", "historia", "por-dentro"],
    promise: ["Motor de decisão agnóstico", "tudo o que se move em uma rota", "dados da rota e do que se move nela", "submotores", "quem conduz"],
    formerScope: /para veículos|qualquer categoria|zonas de frenagem/i,
    routes: ["Corrida", "Estrada", "Trilho", "Água", "Ar", "Fábrica e armazém", "Pessoas"],
    engines: [ENGINE.name, "Add-ons", "Drive Engine", "Outro segmento", "Mais um segmento"],
    categories: ["Fórmula 1", "Fórmula 2", "NASCAR"],
    independence: ["Infraestrutura própria", "Escala própria", "Ciclo de vida próprio"],
    reason: /DRY.*Don’t Repeat Yourself.*não se repita/,
    alerts: [
      ["Experiente", "50 m"],
      ["Baixa visão moderada", "100 m"],
      ["Muita carga mental", "150 m"],
      ["Iniciante", "200 m"],
      ["Cansado em prova longa", "200 m"],
      ["Limitação motora nos braços", "mais de 200 m"],
    ],
    source: ["Simulação", "Mônaco", "200 mil passagens", "semente 7", "perfis supostos"],
    conditions: ["limitação motora", "tremor", "baixa visão", "surdez", "atenção"],
    perception: ["tempo de reação", "cada tipo de aviso"],
    profile: "perfil dela",
  },
  en: {
    sections: ["routes", "sub-engines", "alert", "history", "inside"],
    promise: ["Agnostic decision engine", "anything that moves along a route", "data of the route and of what moves along it", "sub-engines", "driver profiles"],
    formerScope: /for vehicles|any category|braking zones/i,
    routes: ["Racing", "Road", "Rail", "Water", "Air", "Factory and warehouse", "People"],
    engines: [ENGINE.name, "Add-ons", "Drive Engine", "Another segment", "One more segment"],
    categories: ["Formula 1", "Formula 2", "NASCAR"],
    independence: ["Its own infrastructure", "Its own scale", "Its own life cycle"],
    reason: /DRY.*Don’t Repeat Yourself/,
    alerts: [
      ["Experienced", "50 m"],
      ["Moderate low vision", "100 m"],
      ["High mental load", "150 m"],
      ["Beginner", "200 m"],
      ["Tired in a long race", "200 m"],
      ["Motor impairment in the arms", "more than 200 m"],
    ],
    source: ["Simulation", "Monaco", "200 thousand passes", "seed 7", "assumed profiles"],
    conditions: ["motor impairment", "tremor", "low vision", "deafness", "attention"],
    perception: ["reaction time", "each type of alert"],
    profile: "that person's profile",
  },
};

const FACTS = ["27+", "9+", "6+", "3+"];
const MEDICAL_PROMISE = /saúde|médic|tratamento|diagnóstico|paciente|terap|clínic|reabilit|\bcura|health|medical|treatment|diagnosis|patient|therap|clinic|rehabilit|\bcure/i;

const sectionOf = (page, id) => page.match(new RegExp(`<section class="section[^"]*" id="${id}"[\\s\\S]*?</section>`))[0];
const tagged = (html, tag) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, "g"))].map(([, content]) => visibleText(content));
const listOf = (html, name) => html.match(new RegExp(`<(ul|ol) class="${name}"[\\s\\S]*?</\\1>`))[0];
const missing = (html, facts) => facts.filter((fact) => !visibleText(html).includes(fact));

for (const [language, texts] of Object.entries(TEXTS)) {
  const page = read(projectFile(language, ENGINE.slug));
  const [routes, engines, alert, , inside] = texts.sections.map((id) => sectionOf(page, id));
  const opening = page.match(/<section class="hero[\s\S]*?<\/section>/)[0];

  test(`as três cenas do motor vêm entre a abertura e a história em ${language}`, () => {
    const ids = attributeValues(page.match(/<section\b[^>]*>/g).join(" "), "id");
    assert.deepEqual(ids, texts.sections);
  });

  test(`a abertura do motor diz o nome, o alcance e o diferencial em ${language}`, () => {
    assert.deepEqual(tagged(opening, "h1"), [ENGINE.name]);
    assert.deepEqual(missing(opening, texts.promise), []);
  });

  test(`a abertura do motor só traz números conferidos em ${language}`, () => {
    assert.deepEqual(tagged(opening, "dd"), FACTS);
    assert.doesNotMatch(visibleText(page), /143|28\+/);
  });

  test(`a paisagem dá nome a cada rota desenhada em ${language}`, () => {
    const labels = listOf(routes, "route-labels");
    assert.deepEqual(tagged(labels, "strong"), texts.routes);
    assert.equal(routes.match(/<path id="route-/g).length, texts.routes.length);
  });

  test(`cada rótulo fica dentro da paisagem em ${language}`, () => {
    const places = [...listOf(routes, "route-labels").matchAll(/--x: ([\d.]+)%; --y: ([\d.]+)%/g)].map(([, x, y]) => [Number(x), Number(y)]);
    assert.equal(places.length, texts.routes.length);
    for (const place of places) for (const share of place) assert.ok(share > 5 && share < 95, String(place));
  });

  test(`um núcleo se divide em submotores independentes em ${language}`, () => {
    assert.deepEqual(tagged(engines, "h3"), texts.engines);
    assert.deepEqual(tagged(listOf(engines, "chips"), "li"), texts.categories);
    assert.deepEqual(tagged(listOf(engines, "traits"), "strong"), texts.independence);
    assert.match(visibleText(engines), texts.reason);
  });

  test(`o gráfico mostra a distância de aviso de cada pessoa em ${language}`, () => {
    const chart = listOf(alert, "alert-list");
    const rows = [...chart.matchAll(/<li[\s\S]*?<\/li>/g)].map(([row]) => [...tagged(row, "span"), ...tagged(row, "strong")]);
    assert.deepEqual(rows, texts.alerts);
    assert.deepEqual(missing(alert, texts.source), []);
  });

  test(`o tamanho de cada barra segue a distância em ${language}`, () => {
    const shares = [...listOf(alert, "alert-list").matchAll(/--share: ([\d.]+)/g)].map(([, share]) => Number(share));
    const meters = texts.alerts.slice(0, -1).map(([, value]) => Number.parseInt(value, 10));
    const [reference] = shares;
    meters.forEach((distance, index) => assert.ok(Math.abs(shares[index] / reference - distance / meters[0]) < 0.02, `${distance} m`));
    assert.ok(shares.at(-1) > Math.max(...shares.slice(0, -1)));
  });

  test(`todo desenho das cenas é ignorado pelo leitor de tela em ${language}`, () => {
    const drawings = [routes, engines, alert].join("").match(/<(?:svg|canvas)\b[^>]*>/g);
    assert.ok(drawings.length > 5);
    assert.deepEqual(drawings.filter((drawing) => !drawing.includes('aria-hidden="true"')), []);
  });

  test(`as caixas explicam a acessibilidade dentro do cálculo em ${language}`, () => {
    assert.deepEqual(missing(inside, [...texts.conditions, ...texts.perception, texts.profile]), []);
  });

  test(`o motor não se limita mais a veículos em ${language}`, () => {
    assert.doesNotMatch(visibleText(page.replace(/<table[\s\S]*?<\/table>/g, "")), texts.formerScope);
  });

  test(`a página do motor não promete efeito médico em ${language}`, () => {
    assert.doesNotMatch(visibleText(page), MEDICAL_PROMISE);
  });
}
