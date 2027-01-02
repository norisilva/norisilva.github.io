import { CYCLES, NORWRIGHT_SINCE } from "../../../content/evolution.mjs";
import { cyclesDrawing } from "../../drawings/cycles.mjs";
import { norwrightDrawing } from "../../drawings/norwright.mjs";
import { html } from "../../html.mjs";
import { drawer } from "../explore.mjs";
import { cover, lockBadge, more, node, projectAccess, projectAction, section, sectionHead, way } from "../components.mjs";
import { longDate, shortDate } from "../dates.mjs";

const PHASES = ["engine", "factory"];
const SCREEN_SIZES = "(min-width: 70rem) 592px, calc(100vw - 4rem)";

const phaseTag = (name, date, t) => html`<p class="phase-tag"><span>${name}</span> ${longDate(date, t)}</p>`;

const phase = (project, t, name) => html`<article class="phase phase--${name}">
  ${node()}
  ${way("phase-in", "joint")}
  ${way("phase-out", "start")}
  ${name === "factory" && way("phase-side", "corner")}
  <figure class="screen">${cover({ slug: project.slug, alt: project.cover, sizes: SCREEN_SIZES })}</figure>
  ${phaseTag(project.stage, project.since, t)}
  <h3>${project.name}</h3>
  <p>${project.brief}</p>
  <div class="actions">
    ${projectAction(project, t)}
    ${more(`${t.projectsRoot}${project.slug}/`, t.ui.seeProject)}
  </div>
  ${projectAccess(project, t)}
</article>`;

const norwright = (content, t) => html`<article class="card norwright">
  ${phaseTag(content.stage, NORWRIGHT_SINCE, t)}
  <h3>${content.name}</h3>
  <p>${content.summary}</p>
  <p class="adoption">${content.reach}</p>
  ${norwrightDrawing(content)}
  <div class="actions">${lockBadge(t.ui.closedSource)}</div>
</article>`;

const cycle = ({ date, commit }, { title, summary }, index, t) => html`<li style="--index: ${index}">
  <strong>${title}</strong>
  <span>${summary}</span>
  ${shortDate(date, t)}
  <code>${commit}</code>
</li>`;

const method = ({ cycles, ...content }, t) =>
  drawer({
    ...content,
    name: "empirical",
    body: html`${cyclesDrawing(CYCLES.length)}
    <ol class="cycles">
      ${CYCLES.map((milestone, index) => cycle(milestone, cycles[index], index, t))}
    </ol>`,
  });

export function agents({ t, other, projects }) {
  const phases = projects.filter((project) => project.area === "agents");
  if (phases.length !== PHASES.length) throw new Error(`A seção de times agênticos mostra ${PHASES.length} projetos, mas há ${phases.length}`);
  return section({
    content: t.agents,
    alternate: other.agents,
    name: "agents",
    body: html`${sectionHead(t.agents)}
<div class="evolution">
  ${way("evolution-drop", "drop")}
  ${way("evolution-turn", "corner")}
  ${way("evolution-level", "corner")}
  <div class="rail rail--narrow phases" role="group" aria-label="${t.agents.title}" data-rail>
    ${phases.map((project, index) => phase(project, t, PHASES[index]))}
  </div>
  <div class="framework">
    ${way("framework-side", "corner")}
    ${way("framework-turn", "corner")}
    ${node("large")}
    ${norwright(t.agents.norwright, t)}
    ${method(t.agents.method, t)}
    ${way("card-bottom")}
  </div>
</div>`,
  });
}
