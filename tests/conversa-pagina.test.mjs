import assert from "node:assert/strict";
import { test } from "node:test";
import { EXTERNAL } from "../content/links.mjs";
import { DOCUMENTS, HOME, attributeValues, read, visibleText } from "./helpers.mjs";

const STEPS = ["subject", "message", "person", "inbox", "choice", "times", "message-sent", "booking-sent"];
const REASONS = ["short", "personal", "invalid", "expired", "taken", "pending", "failed", "interaction"];
const WHATSAPP = { pt: /conversa assíncrona, de acordo com a disponibilidade/i, en: /asynchronous conversation, according to availability/i };
const CHANNELS = { pt: /WhatsApp.+vídeo.+mensagem/, en: /WhatsApp.+video.+message/ };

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

  test(`o título da seção serve para todos os assuntos em ${language}`, () => {
    const section = read(HOME[language]).match(/<section class="section partnership"[\s\S]*?<\/h2>/)[0];
    assert.equal(visibleText(section).trim(), { pt: "Colaboração", en: "Collaboration" }[language]);
  });

  test(`mentoria e café estão entre os assuntos, e todo assunto tem a sua pergunta em ${language}`, () => {
    assert.match(visibleText(stepOf(card, "subject")), { pt: /Mentoria[\s\S]*Um café/, en: /Mentoring[\s\S]*A coffee/ }[language]);
    for (const subject of attributeValues(card, "data-subject")) assert.ok(attributeValues(stepOf(card, "message"), `data-${subject}`)[0].length > 10, subject);
  });

  test(`toda recusa do serviço tem um texto em ${language}`, () => {
    for (const reason of REASONS) assert.ok(attributeValues(card, `data-${reason}`)[0]?.length > 10, reason);
  });

  test(`o WhatsApp avisa que a conversa é assíncrona em ${language}`, () => {
    assert.match(visibleText(stepOf(card, "choice")), WHATSAPP[language]);
  });

  test(`antes de pedir o e-mail, a página diz o que ele abre em ${language}`, () => {
    for (const name of ["subject", "person", "inbox"]) assert.match(visibleText(stepOf(card, name)), CHANNELS[language], name);
    assert.match(card.match(/<ol class="trail"[\s\S]*?<\/ol>/)[0], CHANNELS[language]);
  });

  test(`quem quer ver código vai dar uma olhada no fonte, e sem JavaScript sobram os canais públicos em ${language}`, () => {
    assert.ok(attributeValues(stepOf(card, "subject"), "href").includes({ pt: "/acesso/", en: "/en/access/" }[language]));
    const fallback = card.match(/<div class="actions">([\s\S]*?)<\/div>/)[1];
    assert.deepEqual(attributeValues(fallback, "href"), [EXTERNAL.linkedin, EXTERNAL.github]);
  });

  test(`os campos dizem ao navegador o que são em ${language}`, () => {
    assert.deepEqual(attributeValues(stepOf(card, "person"), "autocomplete"), ["name", "organization", "email"]);
  });
}

test("o rodapé de toda página conta do Arctic Code Vault e leva ao programa oficial", () => {
  const sentences = { pt: "Código preservado no Arctic Code Vault, em Svalbard", en: "Code preserved in the Arctic Code Vault, in Svalbard" };
  for (const { name, language, html } of DOCUMENTS) {
    const footer = html.match(/<footer class="site-footer">[\s\S]*?<\/footer>/)[0];
    assert.ok(footer.replace(/<[^>]+>/g, "").includes(sentences[language]), name);
    assert.ok(attributeValues(footer, "href").includes("https://archiveprogram.github.com/arctic-vault/"), name);
  }
});

test("o rodapé de toda página leva à parceria", () => {
  for (const { name, language, html } of DOCUMENTS) {
    const footer = html.match(/<footer[\s\S]*?<\/footer>/)[0];
    const target = { pt: /^(?:\/)?#parceria$/, en: /^(?:\/en\/)?#partnership$/ }[language];
    assert.ok(attributeValues(footer, "href").some((href) => target.test(href)), name);
  }
});
