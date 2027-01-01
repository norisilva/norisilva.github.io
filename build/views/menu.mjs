import { html, raw } from "../html.mjs";

const GROUPS = {
  people: ["career", "people", "community", "accessibility"],
  work: ["method", "pace", "insight", "agents"],
  creations: ["projects", "book", "content", "partnership"],
};

const menuIcon = raw('<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path class="menu-lines" d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/><path class="menu-cross" d="m4 4 8 8m0-8-8 8"/></svg>');

export const sectionLink = (t, name) => `${t.root}#${t[name].id}`;

const item = (t, name) => html`<li><a href="${sectionLink(t, name)}"><strong>${t[name].nav ?? t[name].shortTitle}</strong> <span>${t.menu.summaries[name]}</span></a></li>`;

function group(t, [name, sections]) {
  const titleId = `${t.ui.menuId}-${t.menu.groups[name].id}`;
  return html`<div>
  <p class="menu-title" id="${titleId}">${t.menu.groups[name].title}</p>
  <ul aria-labelledby="${titleId}">
    ${sections.map((section) => item(t, section))}
  </ul>
</div>`;
}

export const menuButton = ({ t }) => html`<button class="tool menu-button" type="button" popovertarget="${t.ui.menuId}" aria-label="${t.ui.menu}">
  ${menuIcon} <span class="menu-label">${t.ui.menuShort}</span>
</button>`;

export const menu = ({ t }) => html`<nav class="panel menu" id="${t.ui.menuId}" popover aria-label="${t.ui.menu}" data-menu>
  ${Object.entries(GROUPS).map((entry) => group(t, entry))}
  <button class="menu-ergonomics needs-js" type="button" popovertarget="${t.ui.ergonomicsId}">${t.ui.ergonomicsLabel}</button>
</nav>`;
