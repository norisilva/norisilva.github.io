import { registrySeal } from "../../drawings/credentials.mjs";
import { cloudDrawing, cmsDrawing, siteBuilderDrawing } from "../../drawings/earlier.mjs";
import { classes, html } from "../../html.mjs";
import { chevron } from "../components.mjs";

const strip = (drawing, { title, summary }, extra) => html`<article class="strip">
  ${drawing}
  <div>
    <h4>${title}</h4>
    <p>${summary}</p>
  </div>
  ${extra}
</article>`;

const parts = (names) => html`<ul class="parts">
  ${names.map((name) => html`<li>${name}</li>`)}
</ul>`;

const seals = ({ seals: items, registry }) => html`<ul class="seals">
  ${items.map(({ name, number }) => html`<li>${registrySeal()} <p><strong>${name}</strong> <span>${registry}</span> <span>${number}</span></p></li>`)}
</ul>`;

const group = ({ title, items, wide }) => html`<div class="${classes("era-group", wide && "era-group--wide")}">
  <h4>${title}</h4>
  <ul>
    ${items.map((item) => html`<li>${item}</li>`)}
  </ul>
</div>`;

export const earlier = (content) => html`<details class="card earlier">
  <summary>
    <h3>${content.title}</h3>
    <span><span class="when-closed">${content.closed}</span> <span class="when-open">${content.opened}</span></span>
    <span class="button"><span class="when-closed">${content.open}</span> <span class="when-open">${content.close}</span> ${chevron}</span>
  </summary>
  <div class="earlier-body">
    <div class="highlight">${strip(cloudDrawing(), content.cloud, parts(content.cloud.parts))}</div>
    <div class="pair">
      ${strip(siteBuilderDrawing(), content.siteBuilder)}
      ${strip(cmsDrawing(), content.cms)}
    </div>
    ${strip(null, content.erps, seals(content.erps))}
    <div class="era-groups">
      ${content.groups.map(group)}
    </div>
  </div>
</details>`;
