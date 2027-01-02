import { decisionDrawing, predictionDrawing, riskDrawing } from "../../drawings/engines.mjs";
import { classes, html } from "../../html.mjs";
import { legend, logo, section, sectionHead, way } from "../components.mjs";
import { foldButton, tabs } from "../explore.mjs";
import { earlier } from "./earlier.mjs";

const YEARS = [2022, 2023, 2024, 2025, 2026];
const RELEASES_PER_YEAR = 4;

const total = ({ value, label }) => html`<p class="total"><strong>${value}</strong> <span>${label}</span></p>`;

const ruler = ({ rulerLabel, legend: names }) => html`<div class="ruler-area">
  ${legend([
    { tone: "tick", label: names.sprint },
    { tone: "node", label: names.release },
  ])}
  <div class="ruler" role="img" aria-label="${rulerLabel}">
    ${way("ruler-start", "corner")}
    ${YEARS.map((year) => html`<div class="ruler-year"><span>${year}</span> ${Array.from({ length: RELEASES_PER_YEAR }, () => html`<i class="release"></i>`)}</div>`)}
    ${way("ruler-end", "corner")}
  </div>
</div>`;

const measured = ({ logo: name, value, name: label, detail, share }) => html`<li class="measured">
  ${logo(name, "large")}
  <div>
    <p><strong>${value}</strong> <span>${label}</span> ${detail && html`<small>${detail}</small>`}</p>
    <i class="share" style="--share: ${share.toFixed(3)}" aria-hidden="true"></i>
  </div>
</li>`;

const counted = ({ value, name }) => html`<li><strong>${value}</strong> <span>${name}</span></li>`;
const named = (name) => html`<li>${name}</li>`;

const column = ({ title, lead = [], others = [], names = [], note }, size) => html`<div class="${classes("column foldable", size)}">
  <h4>${title}</h4>
  <ul>
    ${[...lead.map(measured), ...others.map(counted), ...names.map(named)]}
  </ul>
  ${note && html`<p>${note}</p>`}
</div>`;

const figure = ({ value, title, summary }) => html`<header class="tally-head">
  <h3><span class="tally-value">${value}</span> <span>${title}</span></h3>
  <p>${summary}</p>
</header>`;

const tally = ({ name = "", content, columns, strips, more }) => html`<article class="${classes("card tally", name)}" id="${content.id}-numeros" data-foldable>
  ${figure(content)}
  ${columns}
  ${foldButton({ target: `${content.id}-numeros`, ...more })}
  <div class="strips">
    ${strips}
  </div>
</article>`;

const corporate = (content, more) =>
  tally({
    content,
    more,
    columns: [content.languages, content.clouds, content.databases].map((group) => column(group)),
    strips: html`<div class="strip strip--gold strip--counted">
      <div>
        <h4><span class="strip-value">${content.engines.value}</span> <span>${content.engines.title}</span></h4>
        <p>${content.engines.summary}</p>
      </div>
      ${decisionDrawing()}
    </div>
    <div class="strip">
      <div>
        <h4>${content.messaging.title}</h4>
        <p>${content.messaging.summary}</p>
      </div>
    </div>`,
  });

const engine = (drawing, { title, summary }) => html`<div class="engine">
  ${drawing}
  <div>
    <h5>${title}</h5>
    <p>${summary}</p>
  </div>
</div>`;

const research = (content, more) =>
  tally({
    name: "tally--research",
    content,
    more,
    columns: [column(content.languages), column(content.clouds), column(content.databases, "column--wide"), column(content.messaging)],
    strips: html`<div class="strip strip--blue">
      <h4><span class="strip-value">${content.engines.value}</span> <span>${content.engines.title}</span></h4>
      ${engine(riskDrawing(), content.engines.risk)}
      ${engine(predictionDrawing(), content.engines.prediction)}
    </div>`,
  });

const tabOf = ({ id, tab, value }, body) => ({ id, label: html`${value && html`<strong>${value}</strong> `}${tab}`, body });

export const pace = ({ t, other }) =>
  section({
    content: t.pace,
    alternate: other.pace,
    name: "pace",
    body: html`${way("pace-drop", "drop")}
${way("pace-turn", "corner")}
<div class="pace-head">
  ${sectionHead(t.pace)}
  <div class="totals">
    ${t.pace.totals.map(total)}
  </div>
</div>
${ruler(t.pace)}
<div class="tallies">
  ${tabs({
    label: t.pace.title,
    t,
    items: [
      tabOf(t.pace.corporate, corporate(t.pace.corporate, t.pace.more)),
      tabOf(t.pace.research, research(t.pace.research, t.pace.more)),
      tabOf(t.pace.earlier, earlier(t.pace.earlier)),
    ],
  })}
  ${way("tallies-end")}
</div>`,
  });
