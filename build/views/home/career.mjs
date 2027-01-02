import { awsSeal, boltDrawing } from "../../drawings/credentials.mjs";
import { wispsDrawing } from "../../drawings/scenery.mjs";
import { classes, html } from "../../html.mjs";
import { foldButton } from "../explore.mjs";
import { node, section, sectionHead } from "../components.mjs";

const credential = ({ title, summary }) => html`<div class="credential">
  ${boltDrawing()}
  ${awsSeal()}
  <div>
    <h4>${title}</h4>
    <p>${summary}</p>
  </div>
</div>`;

const EARLY_ROLES_FROM = 4;

const role = (item, index) => html`<li class="${classes("role", index >= EARLY_ROLES_FROM && "foldable")}">
  <p class="role-period">${item.period}</p>
  ${node(index === 0 ? "large" : "")}
  <article class="role-card">
    <h3>${item.company}</h3>
    <p class="role-title">${item.role}</p>
    <p>${item.summary}</p>
  </article>
  ${item.credential && credential(item.credential)}
</li>`;

export const career = ({ t, other }) =>
  section({
    content: t.career,
    alternate: other.career,
    name: "career",
    body: html`${sectionHead(t.career)}
<div class="career-track" id="${t.career.id}-empresas" data-foldable>
  ${wispsDrawing()}
  <ol class="roles">
    ${t.career.roles.map(role)}
  </ol>
</div>
${foldButton({ target: `${t.career.id}-empresas`, ...t.career.early })}`,
  });
