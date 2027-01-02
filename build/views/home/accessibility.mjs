import { accessibilityDrawing } from "../../drawings/accessibility.mjs";
import { html } from "../../html.mjs";
import { figureCard, section, sectionHead, way } from "../components.mjs";

export const accessibility = ({ t, other }) =>
  section({
    content: t.accessibility,
    alternate: other.accessibility,
    name: "accessibility",
    body: html`${sectionHead(t.accessibility)}
<div class="trio-area">
  <ul class="rail rail--narrow trio" aria-label="${t.accessibility.title}" data-rail>
    ${t.accessibility.items.map((item) => figureCard({ ...item, drawing: accessibilityDrawing(item.drawing) }))}
  </ul>
  ${way("trio-in")}
  ${way("trio-out", "start")}
</div>`,
  });
