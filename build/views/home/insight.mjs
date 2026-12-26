import { aiDrawing, observabilityDrawing } from "../../drawings/insight.mjs";
import { html } from "../../html.mjs";
import { legend, logo, marks, section, sectionHead, way } from "../components.mjs";

const tool = ({ logo: name, name: label }) => html`<li>${logo(name, "small")} <span>${label}</span></li>`;

const observability = ({ title, summary, diagram, labels, tools }) => html`<li class="card figure-card">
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
  ${way("card-top")}
  ${way("card-bottom")}
</li>`;

export const insight = ({ t, other }) =>
  section({
    content: t.insight,
    alternate: other.insight,
    name: "insight",
    body: html`${sectionHead(t.insight)}
<ul class="duo">
  ${observability(t.insight.observability)}
  ${ai(t.insight.ai)}
</ul>`,
  });
