import { awsSeal, boltDrawing } from "../../drawings/credentials.mjs";
import { wispsDrawing } from "../../drawings/scenery.mjs";
import { html } from "../../html.mjs";
import { node, section, sectionHead } from "../components.mjs";

const credential = ({ title, summary }) => html`<div class="credential">
  ${boltDrawing()}
  ${awsSeal()}
  <div>
    <h4>${title}</h4>
    <p>${summary}</p>
  </div>
</div>`;

const role = (item, index) => html`<li class="role">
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
<div class="career-track">
  ${wispsDrawing()}
  <ol class="roles">
    ${t.career.roles.map(role)}
  </ol>
</div>`,
  });
