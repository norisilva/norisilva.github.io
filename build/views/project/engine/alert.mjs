import { classes, html } from "../../../html.mjs";
import { marks, sectionHead, way } from "../../components.mjs";

const AXIS_METERS = 240;
const TICKS = [200, 150, 100, 50];

const row = ({ name, meters }, beyond) => html`<li class="${classes("alert-row", meters === null && "alert-row--beyond")}" style="--share: ${((meters ?? AXIS_METERS) / AXIS_METERS).toFixed(3)}"><span>${name}</span> <strong>${meters === null ? beyond : `${meters} m`}</strong></li>`;

const axis = marks(TICKS.map((meters) => `${meters} m`), TICKS.map((meters) => (100 - (meters / AXIS_METERS) * 100).toFixed(2)));

export function alert({ t, other, project }) {
  const { id } = t.project.alert;
  const { title, lede, brake, beyond, profiles, note } = project.alert;
  return html`<section class="section alert" id="${id}" data-alt="${other.project.alert.id}" aria-labelledby="${id}-titulo">
  <div class="wrap">
    ${sectionHead({ id, title, lede })}
    <div class="alert-chart">
      ${way("alert-lane", "corner")}
      ${way("alert-brake", "corner")}
      <ul class="alert-list">
        ${profiles.map((profile) => row(profile, beyond))}
      </ul>
      <p class="alert-brake">${brake}</p>
      ${axis}
    </div>
    <p class="alert-note">${note}</p>
  </div>
</section>`;
}
