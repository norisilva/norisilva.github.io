import { html } from "../../html.mjs";
import { bullets, chips, more, node, projectAccess, projectAction, sectionHead, way } from "../components.mjs";

const part = (item, t) => html`<article class="card part">
  ${node("small", null)}
  <h3>${item.title}</h3>
  <p class="part-tag">${item.tag}</p>
  <p>${item.summary}</p>
  ${bullets(item.points)}
  ${item.stack && chips(item.stack, t.project.inside.stack.title)}
  ${"site" in item && projectAction(item, t)}
  ${projectAccess({ ...item, name: item.title }, t)}
</article>`;

const formula = ({ core, addOns, name }) => html`<p class="formula"><span>${core}</span> <i>+</i> <span>${addOns}</span> <i>=</i> <strong>${name}</strong></p>`;

const assembly = ({ summary, link }, t) => html`<div class="card assembly">
  ${formula(t.project.driveEngine)}
  <div>
    <p>${summary}</p>
    ${more(`${t.projectsRoot}${link.slug}/`, link.label)}
  </div>
</div>`;

export function parts({ t, other, project }) {
  const { id } = t.project.parts;
  const { title, lede, items, engine } = project.parts;
  return html`<section class="section parts" id="${id}" data-alt="${other.project.parts.id}" aria-labelledby="${id}-titulo">
  <div class="wrap">
    ${way("parts-drop", "drop")}
    ${way("parts-turn", "corner")}
    ${sectionHead({ id, title, lede })}
    <div class="part-list" style="--count: ${items.length}">
      ${way("parts-start", "corner")}
      ${way("parts-end", "corner")}
      ${items.map((item) => part(item, t))}
    </div>
    ${assembly(engine, t)}
  </div>
</section>`;
}
