import { html } from "../../html.mjs";
import { bullets, chips, more, way } from "../components.mjs";
import { audit, captures } from "./evidence.mjs";

const drawer = ({ title, hint, body, open = false }) => html`<details class="card drawer" ${open && html`open`}>
  <summary><h3>${title}</h3> <span class="drawer-hint">${hint}</span> <i class="toggle" aria-hidden="true"></i></summary>
  <div class="drawer-body">${body}</div>
</details>`;

const detail = ({ title, hint, summary, points, link }, t) => ({
  title,
  hint,
  body: html`<p>${summary}</p>
${bullets(points)}
${link && more(`${t.projectsRoot}${link.slug}/`, link.label)}`,
});

function drawers({ t, project }) {
  const names = t.project.inside;
  return [
    { ...names.how, body: html`<p>${project.how}</p>`, open: true },
    ...(project.details ?? []).map((item) => detail(item, t)),
    project.audit && { title: project.audit.title, hint: project.audit.hint, body: audit(project.audit, t) },
    { ...names.use, body: bullets(project.use) },
    project.stack && { ...names.stack, body: chips(project.stack) },
    project.captures && { title: project.captures.title, hint: project.captures.hint, body: captures(project.captures) },
  ].filter(Boolean);
}

export function inside(page) {
  const { id, title } = page.t.project.inside;
  return html`<section class="section inside" id="${id}" data-alt="${page.other.project.inside.id}" aria-labelledby="${id}-titulo">
  <div class="wrap">
    ${way("inside-drop", "drop")}
    ${way("inside-turn", "corner")}
    <h2 id="${id}-titulo">${title}</h2>
    <div class="drawers">
      ${drawers(page).map(drawer)}
    </div>
  </div>
</section>`;
}
