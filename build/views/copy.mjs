import { EXTERNAL } from "../../content/links.mjs";
import { CONVERSATION } from "../../content/partnership.mjs";
import { html } from "../html.mjs";
import { more } from "./components.mjs";
import { notice, step, trail } from "./steps.mjs";

const heading = (content) => html`<h2 tabindex="-1">${content}</h2>`;

const row = (label, content) => html`<div><dt>${label}</dt> <dd>${content}</dd></div>`;

const recordStep = ({ texts }) => step({
  name: "record",
  heading: heading(html`<span data-project></span>, ${texts.title} <span data-number></span>`),
  body: html`<dl class="summary">
    ${row(texts.holder, html`<span data-holder></span>`)}
    ${row(texts.version, html`<span data-version></span>, ${texts.issued} <span data-issued></span>`)}
    ${row(texts.license.label, texts.license.text)}
    ${row(texts.signature.label, html`<span data-signature></span>`)}
  </dl>
  <p class="conversation-note">${texts.until} <span data-until></span>.</p>
  <p role="status" data-progress></p>
  ${notice()}
  <div class="step-actions"><button class="button button--primary" type="button" data-press="download">${texts.download}</button> <a class="quiet" href="${EXTERNAL.apacheLicense}" target="_blank" rel="noopener">${texts.license.read}</a></div>`,
});

const endedStep = ({ t, texts: { ended } }) => step({ name: "ended", heading: heading(ended.title), body: html`<p>${ended.text}</p>
  ${more(t.accessPath, t.ui.lookAtSource)}` });

const failedStep = ({ texts }) => step({
  name: "failed",
  heading: heading(texts.unopened),
  body: html`<p>${texts.failed}</p>
  <div class="step-actions"><button class="button" type="button" data-press="retry">${texts.retry}</button></div>`,
});

const dataOf = ({ registered, number, signature, preparing, ready, file, failed }) => Object.entries({ registered, prefix: number, valid: signature.valid, unchecked: signature.unchecked, preparing, ready, file, failed }).map(([name, text]) => html`data-${name}="${text}"`);

export const copyPage = ({ t, texts }) => html`<section class="section access" aria-labelledby="copia-titulo">
  <div class="wrap">
    <h1 id="copia-titulo">${texts.heading}</h1>
    <p class="lede">${texts.lede}</p>
    <p class="without-script">${texts.withoutScript}</p>
    <div class="card request needs-js" data-copy data-endpoint="${CONVERSATION.endpoint}" ${dataOf(texts)}>
      ${trail(texts)}
      <div class="steps">
        ${[recordStep, endedStep, failedStep].map((view) => view({ t, texts }))}
      </div>
    </div>
  </div>
</section>`;
