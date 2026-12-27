import assert from "node:assert/strict";
import { test } from "node:test";
import { EXTERNAL } from "../content/links.mjs";
import { DOCUMENTS, HOME, attributeValues, read, visibleText } from "./helpers.mjs";

const STEPS = ["subject", "message", "person", "inbox", "choice", "times", "message-sent", "booking-sent"];
const REASONS = ["personal", "invalid", "expired", "taken", "pending", "failed", "interaction"];
const PREFERENCE = { pt: /a qualquer hora, de preferência fora do horário comercial/i, en: /any time, preferably outside business hours/i };

const cardOf = (language) => read(HOME[language]).match(/<div class="card conversation"[\s\S]*<\/section>/)[0];
const stepOf = (card, name) => card.split(/(?=<(?:div|form) class="step")/).find((step) => step.includes(`data-step="${name}"`));

for (const language of Object.keys(HOME)) {
  const card = cardOf(language);

  test(`a conversa começa pelo assunto e o resto fica escondido em ${language}`, () => {
    assert.deepEqual(attributeValues(card, "data-step"), STEPS);
    for (const name of STEPS) assert.equal(/^<[^>]*\shidden/.test(stepOf(card, name)), name !== "subject", name);
  });

  test(`toda etapa tem título que recebe o foco e lugar para o aviso em ${language}`, () => {
    for (const name of STEPS) assert.match(stepOf(card, name), /<h3 [^>]*tabindex="-1"/, name);
    for (const name of ["subject", "person", "choice", "times"]) assert.match(stepOf(card, name), /role="alert" data-status/, name);
  });

  test(`toda recusa do serviço tem um texto em ${language}`, () => {
    for (const reason of REASONS) assert.ok(attributeValues(card, `data-${reason}`)[0]?.length > 10, reason);
  });

  test(`o WhatsApp avisa a preferência de horário em ${language}`, () => {
    assert.match(visibleText(stepOf(card, "choice")), PREFERENCE[language]);
  });

  test(`código aberto vai direto ao GitHub, e sem JavaScript sobram os canais públicos em ${language}`, () => {
    assert.ok(attributeValues(stepOf(card, "subject"), "href").includes(EXTERNAL.repositories));
    const fallback = card.match(/<div class="actions">([\s\S]*?)<\/div>/)[1];
    assert.deepEqual(attributeValues(fallback, "href"), [EXTERNAL.linkedin, EXTERNAL.github]);
  });

  test(`os campos dizem ao navegador o que são em ${language}`, () => {
    assert.deepEqual(attributeValues(stepOf(card, "person"), "autocomplete"), ["name", "organization", "email"]);
  });
}

test("o rodapé de toda página leva à parceria", () => {
  for (const { name, language, html } of DOCUMENTS) {
    const footer = html.match(/<footer[\s\S]*?<\/footer>/)[0];
    const target = { pt: /^(?:\/)?#parceria$/, en: /^(?:\/en\/)?#partnership$/ }[language];
    assert.ok(attributeValues(footer, "href").some((href) => target.test(href)), name);
  }
});
