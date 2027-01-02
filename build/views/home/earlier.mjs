import { registrySeal } from "../../drawings/credentials.mjs";
import { cloudDrawing, cmsDrawing, siteBuilderDrawing } from "../../drawings/earlier.mjs";
import { classes, html } from "../../html.mjs";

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

export const earlier = (content) => html`<article class="card earlier">
  <header>
    <h3>${content.title}</h3>
    <p>${content.summary}</p>
  </header>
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
</article>`;
