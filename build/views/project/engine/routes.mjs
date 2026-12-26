import { SCENE } from "../../../../assets/js/landscape.js";
import { ROUTE_MARKS, landscapeDrawing } from "../../../drawings/landscape.mjs";
import { classes, html } from "../../../html.mjs";
import { sectionHead, way } from "../../components.mjs";

const LABEL_SIDES = { race: "center", people: "right", factory: "below" };

const across = (mark) => `${((ROUTE_MARKS[mark].x / SCENE.width) * 100).toFixed(1)}%`;
const down = (mark) => `${((ROUTE_MARKS[mark].y / SCENE.height) * 100).toFixed(1)}%`;
const placeOf = (mark) => `--x: ${across(mark)}; --y: ${down(mark)}`;

const label = ({ route, name, examples }) => html`<li class="${classes("route-label", LABEL_SIDES[route] && `route-label--${LABEL_SIDES[route]}`)}" style="${placeOf(route)}"><strong>${name}</strong> <span>${examples}</span></li>`;

export function routes({ t, other, project }) {
  const { id } = t.project.routes;
  const { title, lede, items } = project.scenes.routes;
  return html`<section class="section routes" id="${id}" data-alt="${other.project.routes.id}" aria-labelledby="${id}-titulo">
  <div class="wrap">
    ${way("routes-drop", "drop")}
    ${way("routes-turn", "corner")}
    ${sectionHead({ id, title, lede })}
  </div>
  <div class="landscape" style="${placeOf("core")}">
    <div class="landscape-window">
      <div class="landscape-view">
        <canvas class="terrain" data-terrain aria-hidden="true"></canvas>
        ${landscapeDrawing()}
        <i class="core" aria-hidden="true"></i>
      </div>
    </div>
    ${way("routes-core")}
    ${way("routes-exit", "start", placeOf("exit"))}
    <ul class="route-labels" style="--exit: ${across("exit")}">
      ${items.map(label)}
    </ul>
  </div>
</section>`;
}
