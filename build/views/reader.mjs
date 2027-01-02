import { OWNER } from "../../content/links.mjs";
import { CONVERSATION } from "../../content/partnership.mjs";
import { brandMark } from "../drawings/brand.mjs";
import { html } from "../html.mjs";
import { lockBadge, more } from "./components.mjs";
import { EARLY_PREFERENCES, fontPreload, icons, stylesheets } from "./head.mjs";

const policyFor = (scripts) => [
  "default-src 'none'",
  `script-src 'self' ${scripts.map(({ hash }) => `'${hash}'`).join(" ")}`,
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  `connect-src ${CONVERSATION.endpoint}`,
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

const granted = (texts) => html`${texts.accessOf} <strong data-name></strong>, ${texts.until} <span data-until></span>`;

const stateScreen = ({ name, title, text, action, badge }) => html`<section class="reader-state" data-screen="${name}" hidden>
  ${badge}
  <h2 tabindex="-1" ${name === "entrance" && html`data-item-name`}>${title}</h2>
  <p>${text}</p>
  ${action}
</section>`;

const entrance = ({ texts, badge }) => stateScreen({
  name: "entrance",
  badge,
  title: texts.heading,
  text: html`${granted(texts)}. ${texts.terms}`,
  action: html`<p class="reader-alert" role="alert" data-status></p>
  <button class="button button--primary" type="button" data-press="enter">${texts.enter}</button>`,
});

const ended = ({ t, texts, badge }) => stateScreen({ name: "ended", badge, ...texts.ended, action: more(t.accessPath, t.ui.lookAtSource) });

const pause = ({ texts, badge }) => stateScreen({ name: "pause", badge, ...texts.pause, action: html`<button class="button" type="button" data-press="resume">${texts.pause.back}</button>` });

const failed = ({ texts, badge }) => stateScreen({ name: "failed", badge, title: texts.unopened, text: texts.failed, action: html`<button class="button" type="button" data-press="retry">${texts.retry}</button>` });

const route = ({ texts, badge }) => html`<nav class="card reader-route" aria-labelledby="roteiro-titulo" data-route>
  ${badge}
  <p class="eyebrow">${texts.route.label}</p>
  <h2 id="roteiro-titulo" tabindex="-1" data-item-name>${texts.heading}</h2>
  <p><span data-total></span> ${texts.route.count}</p>
  <ol class="groups" data-groups></ol>
  <p class="deal"><strong>${texts.deal.title}</strong> ${texts.deal.text}</p>
  <p class="reader-holder">${granted(texts)}</p>
</nav>`;

const turn = (direction, label, content) => html`<button class="${direction === "next" ? "button button--primary" : "quiet"}" type="button" data-press="${direction}">${label} ${content}</button>`;

const file = ({ texts }) => html`<article class="card reader-file" aria-labelledby="arquivo-titulo">
  <p class="reader-back"><button type="button" data-press="route"><span aria-hidden="true">←</span> ${texts.route.back}</button></p>
  <header class="file-head">
    <p class="file-folder" data-folder></p>
    <h2 id="arquivo-titulo" tabindex="-1" data-file>${texts.heading}</h2>
    <ul class="file-facts">
      <li data-language></li>
      <li><span data-lines></span> ${texts.file.lines}</li>
      <li data-position></li>
    </ul>
  </header>
  <p class="file-note"><strong>${texts.file.note}</strong> <span data-note></span></p>
  <section class="code" aria-labelledby="arquivo-titulo" tabindex="0" data-code>
    <div class="watermark" aria-hidden="true" data-watermark></div>
    <div class="lines" lang="zxx" translate="no" data-text></div>
  </section>
  <footer class="file-foot">
    <p class="reader-alert" role="alert" data-status></p>
    <p>${texts.file.grantedTo} <strong data-name></strong>, <span data-email></span></p>
    ${turn("previous", texts.file.previous)}
    ${turn("next", texts.file.next, html`<span class="wide">${texts.file.nextDetail}</span> <span aria-hidden="true">→</span>`)}
  </footer>
</article>`;

const models = ({ texts }) => html`<template data-group>
  <li class="group"><h3>${texts.route.label}</h3> <ul></ul></li>
</template>
<template data-entry>
  <li><button type="button" data-press="open" data-index>${texts.heading}</button></li>
</template>`;

export function readerPage({ t, texts, names, stamped }) {
  const { title, description } = texts.meta;
  const view = { t, texts, badge: lockBadge(texts.badge) };
  return html`<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policyFor([EARLY_PREFERENCES, stamped.importMap])}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#05070d">
${icons}
${EARLY_PREFERENCES.markup}
${fontPreload}
${stylesheets(["tokens", "site", "reader"], stamped)}
${stamped.importMap.markup}
<script type="module" src="${stamped("/assets/js/reader.js")}"></script>
</head>
<body class="reader" data-reader data-endpoint="${CONVERSATION.endpoint}" data-names="${JSON.stringify(names)}" data-of="${texts.route.position}" data-failed="${texts.failed}">
<header class="reader-bar">
  <a class="brand" href="${t.root}">${brandMark()} ${OWNER}</a>
  <h1>${texts.heading} <span class="reader-item"><span aria-hidden="true">/</span> <strong data-item-name></strong></span></h1>
  <p class="reader-holder" hidden data-holder>${granted(texts)}</p>
  ${view.badge}
</header>
<main>
<p class="without-script">${texts.withoutScript}</p>
${[entrance, ended, pause, failed].map((screen) => screen(view))}
<div class="workspace" data-screen="workspace" data-view="route" hidden>
${route(view)}
${file(view)}
</div>
</main>
${models(view)}
</body>
</html>
`;
}
