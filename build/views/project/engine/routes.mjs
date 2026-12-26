import { SCENE } from "../../../../assets/js/landscape.js";
import { ROUTE_MARKS, landscapeDrawing } from "../../../drawings/landscape.mjs";
import { html } from "../../../html.mjs";
import { sectionHead, way } from "../../components.mjs";

const LABEL_SIDES = { race: "center", people: "right", factory: "below" };

const share = (value, total) => ((value / total) * 100).toFixed(1);
const placeOf = (mark) => `--x: ${share(ROUTE_MARKS[mark].x, SCENE.width)}%; --y: ${share(ROUTE_MARKS[mark].y, SCENE.height)}%`;

const label = ({ route, name, examples }) => html`<li class="route-label route-label--${LABEL_SIDES[route] ?? "above"}" style="${placeOf(route)}"><strong>${name}</strong> <span>${examples}</span></li>`;

export function routes({ t, other, project }) {
  const { id } = t.project.routes;
  const { title, lede, items } = project.routes;
  return html`<section class="section routes" id="${id}" data-alt="${other.project.routes.id}" aria-labelledby="${id}-titulo">
  <div class="wrap">
    ${way("routes-drop", "drop")}
    ${way("routes-turn", "corner")}
    ${sectionHead({ id, title, lede })}
  </div>
  <div class="landscape">
    <div class="landscape-window">
      <div class="landscape-view">
        <canvas class="terrain" data-terrain aria-hidden="true"></canvas>
        ${landscapeDrawing()}
        <i class="core" aria-hidden="true"></i>
      </div>
    </div>
    ${way("routes-core")}
    <div class="routes-exit" style="${placeOf("exit")}">${way("routes-exit", "start")}</div>
    <ul class="route-labels">
      ${items.map(label)}
    </ul>
  </div>
</section>`;
}
