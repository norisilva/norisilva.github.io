import { aiDrawing, observabilityDrawing } from "../../drawings/insight.mjs";
import { html } from "../../html.mjs";
import { legend, logo, marks } from "../components.mjs";

const tool = ({ logo: name, name: label }) => html`<li>${logo(name, "small")} <span>${label}</span></li>`;

const observability = ({ title, summary, diagram, labels, tools }, { id, alternate }) => html`<li class="card figure-card" id="${id}" data-alt="${alternate}">
  <div class="figure figure--signals">
    <ul class="signal-names" aria-hidden="true">
      ${labels.map((label) => html`<li>${label}</li>`)}
    </ul>
    ${observabilityDrawing(diagram)}
  </div>
  <h3>${title}</h3>
  <p>${summary}</p>
  <ul class="tools-used">
    ${tools.map(tool)}
  </ul>
</li>`;

const ai = ({ title, summary, diagram, labels, legend: names }) => html`<li class="card figure-card">
  <div class="figure figure--ai">
    ${aiDrawing(diagram)}
    ${logo("mcp")}
    ${marks(labels, [11.2, 50, 88.8])}
    ${legend([
      { tone: "blue", label: names[0] },
      { tone: "gold", label: names[1] },
    ])}
  </div>
  <h3>${title}</h3>
  <p>${summary}</p>
</li>`;

export const insightCards = ({ t, other }) => [observability(t.insight.observability, { id: t.insight.id, alternate: other.insight.id }), ai(t.insight.ai)];
