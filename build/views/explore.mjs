import { classes, html, raw } from "../html.mjs";
import { chevron } from "./components.mjs";

const here = (isFirst) => isFirst && raw("data-current");

const tab = ({ id, label, isFirst, group }) => html`<button class="tab" type="button" role="tab" id="${id}-aba" aria-controls="${id}" aria-selected="${String(isFirst)}" ${!isFirst && html`tabindex="-1" data-find="${group}"`}>${label}</button>`;

const panel = ({ id, body, isFirst }) => html`<div class="tab-panel" role="tabpanel" id="${id}" aria-labelledby="${id}-aba" ${here(isFirst)}>
  ${body}
</div>`;

export function tabs({ label, items, t }) {
  const entries = items.map((item, index) => ({ ...item, isFirst: index === 0, group: t.palette.groups.section }));
  return html`<div class="tabs" data-tabs>
  <div class="tab-list needs-js" role="tablist" aria-label="${label}">
    ${entries.map(tab)}
  </div>
  ${entries.map(panel)}
</div>`;
}

const slide = (step, name, label) => html`<button class="slide" type="button" data-slide="${step}" aria-disabled="${String(step < 0)}" aria-label="${name}: ${label}"></button>`;

export const rail = ({ name = "", label, note, items, t }) => html`<div class="rail-area">
  <ul class="${classes("rail", name)}" aria-label="${label}" data-rail>
    ${items}
  </ul>
  <div class="rail-nav needs-js">
    <p>${note}</p>
    ${slide(-1, t.ui.previous, label)}
    ${slide(1, t.ui.next, label)}
  </div>
</div>`;

export const foldButton = ({ target, open, close }) => html`<button class="button fold-button needs-js" type="button" data-action="toggle-fold" aria-controls="${target}" aria-expanded="false"><span class="when-closed">${open}</span> <span class="when-open">${close}</span> ${chevron}</button>`;

export const drawer = ({ name, title, summary, open, close, body }) => html`<details class="${classes("card drawer", name)}">
  <summary>
    <h3>${title}</h3>
    <span class="drawer-summary">${summary}</span>
    <span class="button"><span class="when-closed">${open}</span> <span class="when-open">${close}</span> ${chevron}</span>
  </summary>
  <div class="drawer-body">
    ${body}
  </div>
</details>`;
