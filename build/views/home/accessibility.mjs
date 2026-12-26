import { accessibilityDrawing } from "../../drawings/accessibility.mjs";
import { html } from "../../html.mjs";
import { section, sectionHead, way } from "../components.mjs";

const card = ({ drawing, title, summary }) => html`<li class="card figure-card">
  <div class="figure">${accessibilityDrawing(drawing)}</div>
  <h3>${title}</h3>
  <p>${summary}</p>
</li>`;

export const accessibility = ({ t, other }) =>
  section({
    content: t.accessibility,
    alternate: other.accessibility,
    name: "accessibility",
    body: html`${sectionHead(t.accessibility)}
<div class="trio-area">
  <ul class="trio">
    ${t.accessibility.items.map(card)}
  </ul>
  ${way("trio-in")}
  ${way("trio-out", "start")}
</div>`,
  });
