import { EXTERNAL, OWNER } from "../../content/links.mjs";
import { brandMark } from "../drawings/brand.mjs";
import { html, raw } from "../html.mjs";

const NAVIGATION = ["career", "people", "method", "agents", "projects", "content"];
const SEARCHABLE = ["career", "people", "pace", "method", "insight", "agents", "community", "accessibility", "projects", "content", "partnership"];

const personIcon = raw('<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="3" r="1.4"/><path d="M3 6h10M8 6v4M8 10l-2.5 4.5M8 10l2.5 4.5"/></svg>');
const searchIcon = raw('<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg>');

const sectionLink = (t, name) => `${t.root}#${t[name].id}`;

function languageLinks({ t, paths }) {
  const isPortuguese = t.lang === "pt-BR";
  const current = (active) => (active ? raw('aria-current="page"') : raw("data-switch-language"));
  return html`<nav class="lang" aria-label="${t.ui.language}">
  <a href="${paths.pt}" lang="pt-BR" hreflang="pt-BR" title="Português" ${current(isPortuguese)}>PT</a>
  <a href="${paths.en}" lang="en" hreflang="en" title="English" ${current(!isPortuguese)}>EN</a>
</nav>`;
}

export const header = ({ t, paths }) => html`<header class="site-header">
  <div class="wrap header-bar">
    <a class="brand" href="${t.root}">${brandMark()} ${OWNER}</a>
    <nav class="site-nav" aria-label="${t.ui.sections}">
      ${NAVIGATION.map((name) => html`<a href="${sectionLink(t, name)}">${t[name].nav}</a>`)}
    </nav>
    <div class="tools">
      ${languageLinks({ t, paths })}
      <button class="tool needs-js" type="button" popovertarget="${t.ui.ergonomicsId}" aria-label="${t.ui.ergonomicsLabel}">
        ${personIcon} <span class="tool-label">${t.ui.ergonomics}</span>
      </button>
      <button class="tool needs-js" type="button" data-action="open-palette" aria-keyshortcuts="Control+K Meta+K">
        ${searchIcon} <span class="visually-hidden">${t.ui.search}</span> <kbd data-apple="⌘K">Ctrl K</kbd>
      </button>
    </div>
  </div>
</header>`;

export const footer = ({ t }) => html`<footer class="site-footer">
  <div class="wrap">
    <nav aria-label="${t.ui.links}">
      <ul class="footer-links">
        <li><a href="${EXTERNAL.github}">GitHub</a></li>
        <li><a href="${EXTERNAL.medium}">Medium</a></li>
        <li><a href="${EXTERNAL.youtube}">YouTube</a></li>
        <li><a href="${EXTERNAL.linkedin}">LinkedIn</a></li>
        <li><a href="${EXTERNAL.hackerrank}">HackerRank</a></li>
        <li><a href="${EXTERNAL.email}">${t.ui.email}</a></li>
      </ul>
    </nav>
    <p class="manifesto">${t.ui.manifesto.before} <a href="${EXTERNAL.manifesto}" lang="en">${t.ui.manifesto.name}</a></p>
  </div>
</footer>`;

const preference = ({ name, label, options }) => html`<fieldset class="choice">
  <legend>${label}</legend>
  <div class="segmented">
    ${Object.entries(options).map(([value, text]) => html`<label><input type="radio" name="${name}" value="${value}"> ${text}</label>`)}
  </div>
</fieldset>`;

export const ergonomics = ({ t }) => html`<div class="panel" id="${t.ui.ergonomicsId}" popover role="dialog" aria-labelledby="${t.ui.ergonomicsId}-titulo" data-prefs>
  <h2 class="panel-title" id="${t.ui.ergonomicsId}-titulo">${t.ui.ergonomics}</h2>
  ${t.preferences.map(preference)}
</div>`;

function commands({ t, projects }) {
  const { groups, actions } = t.palette;
  const themeSupport = html`data-supports="(color: light-dark(white, black))"`;
  return html`<template>
  ${SEARCHABLE.map((name) => html`<a data-find="${groups.section}" href="${sectionLink(t, name)}">${t[name].nav ?? t[name].title}</a>`)}
  ${projects.map((project) => html`<a data-find="${groups.project}" href="${t.projectsRoot}${project.slug}/">${project.name}</a>`)}
  <button type="button" data-find="${groups.action}" data-action="switch-language">${actions.switchLanguage}</button>
  <button type="button" data-find="${groups.action}" data-action="copy-email" data-toast="${actions.emailCopied}">${actions.copyEmail}</button>
  <a data-find="${groups.action}" href="${EXTERNAL.github}">${actions.openGithub}</a>
  <a data-find="${groups.action}" href="${EXTERNAL.linkedin}">${actions.openLinkedin}</a>
  ${t.preferences.map(({ name }) => html`<button type="button" data-find="${groups.action}" data-action="cycle-pref" data-pref="${name}" ${name === "theme" && themeSupport}>${actions.cycle[name]}</button>`)}
</template>`;
}

export const palette = ({ t, projects }) => html`<dialog class="palette" id="${t.ui.paletteId}" aria-label="${t.palette.label}" data-palette>
  <label class="visually-hidden" for="${t.ui.paletteId}-busca">${t.palette.prompt}</label>
  <input class="palette-input" id="${t.ui.paletteId}-busca" type="text" role="combobox" aria-expanded="true" aria-controls="${t.ui.paletteId}-lista" aria-autocomplete="list" autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="${t.palette.prompt}">
  <ul class="palette-list" id="${t.ui.paletteId}-lista" role="listbox" tabindex="-1" aria-label="${t.palette.results}"></ul>
  <p class="palette-empty" role="status" data-empty="${t.palette.empty}"></p>
  <p class="palette-keys" aria-hidden="true">
    <span><kbd>↑</kbd> <kbd>↓</kbd> ${t.palette.keys.move}</span>
    <span><kbd>Enter</kbd> ${t.palette.keys.open}</span>
    <span><kbd>Esc</kbd> ${t.palette.keys.close}</span>
  </p>
  ${commands({ t, projects })}
</dialog>`;
