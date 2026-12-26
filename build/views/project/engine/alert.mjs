import { classes, html } from "../../../html.mjs";
import { marks, section, sectionHead, way } from "../../components.mjs";

const AXIS_METERS = 240;
const STEP_METERS = 50;
const TICKS = [200, 150, 100, 50];

const share = (meters) => (meters / AXIS_METERS).toFixed(4);

const row = ({ name, meters }, beyond) => html`<li class="${classes("alert-row", meters === null && "alert-row--beyond")}" style="--share: ${share(meters ?? AXIS_METERS)}"><span>${name}</span> <strong>${meters === null ? beyond : `${meters} m`}</strong></li>`;

const axis = (before) => marks(TICKS.map((meters, index) => (index === 0 ? `${meters} m ${before}` : `${meters} m`)), TICKS.map((meters) => (100 - share(meters) * 100).toFixed(2)));

export function alert({ t, other, project }) {
  const content = t.project.alert;
  const { title, lede, brake, before, beyond, profiles, note } = project.scenes.alert;
  return section({
    content,
    alternate: other.project.alert,
    name: "alert",
    body: html`${sectionHead({ id: content.id, title, lede })}
    <div class="alert-chart">
      ${way("alert-lane", "corner")}
      ${way("alert-brake", "corner")}
      <ul class="alert-list" style="--step: ${share(STEP_METERS)}">
        ${profiles.map((profile) => row(profile, beyond))}
      </ul>
      <p class="alert-brake">${brake}</p>
      ${axis(before)}
    </div>
    <p class="alert-note">${note}</p>`,
  });
}
