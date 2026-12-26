import { engineDrawing, ringsDrawing, splitDrawing, subEngineDrawing } from "../../../drawings/sub-engines.mjs";
import { html } from "../../../html.mjs";
import { chips, sectionHead, way } from "../../components.mjs";

const MAIN_ORB = { name: "main", tone: "gold", moons: 5, width: 232, height: 260, radius: 32 };
const OTHER_ORB = { tone: "cool", width: 190, height: 142, radius: 20 };

const stage = ({ place, drawing, name, summary }) => html`<div class="stage stage--${place}">
  ${drawing}
  <h3>${name}</h3>
  <p>${summary}</p>
</div>`;

const mainPod = ({ summary, categories, label }, name) => html`<li class="card pod pod--main">
  ${way("engines-exit", "start")}
  ${subEngineDrawing(MAIN_ORB)}
  <div>
    <h3>${name}</h3>
    <p>${summary}</p>
    ${chips(categories, label)}
  </div>
</li>`;

const otherPod = ({ name, summary }, index) => html`<li class="card pod">
  ${subEngineDrawing({ ...OTHER_ORB, name: `other-${index + 1}`, moons: 3 - index })}
  <div>
    <h3>${name}</h3>
    <p>${summary}</p>
  </div>
</li>`;

const trait = ({ name, summary }) => html`<li class="card trait"><strong>${name}</strong> <span>${summary}</span></li>`;

export function subEngines({ t, other, project }) {
  const { id } = t.project.subEngines;
  const { title, lede, core, addOns, main, others, traits } = project.subEngines;
  return html`<section class="section sub-engines" id="${id}" data-alt="${other.project.subEngines.id}" aria-labelledby="${id}-titulo">
  <div class="wrap">
    ${way("engines-drop", "drop")}
    ${way("engines-turn", "corner")}
    ${sectionHead({ id, title, lede })}
    <div class="prism">
      ${way("engines-level", "corner")}
      ${way("engines-core", "joint")}
      ${splitDrawing()}
      ${stage({ place: "core", drawing: engineDrawing(), name: project.name, summary: core })}
      ${stage({ place: "add-ons", drawing: ringsDrawing(), ...addOns })}
      <ul class="pods">
        ${mainPod(main, t.project.driveEngine.name)}
        ${others.map(otherPod)}
      </ul>
      ${way("engines-lane", "corner")}
    </div>
    <ul class="traits">
      ${traits.map(trait)}
    </ul>
  </div>
</section>`;
}
