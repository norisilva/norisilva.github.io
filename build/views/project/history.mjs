import { classes, html } from "../../html.mjs";
import { sectionHead, way } from "../components.mjs";

function readableDate(date, { lang, project }) {
  const [year, month, day] = date.split("-").map(Number);
  const name = project.history.months[month - 1];
  return lang === "en" ? `${name} ${day}, ${year}` : `${day} ${name} ${year}`;
}

const moment = (delivery, t) => (delivery.planned ? t.project.history.planned : html`<time datetime="${delivery.date}">${readableDate(delivery.date, t)}</time>`);

const point = ({ delivery, index, current, t }) => html`<label class="${classes("milestone", delivery.planned && "milestone--planned")}">
  <input type="radio" name="entrega" value="${index}" ${index === current && html`checked`}>
  <span class="milestone-date">${moment(delivery, t)}</span>
  <span class="milestone-title">${delivery.title}</span>
  <i class="milestone-node" aria-hidden="true"></i>
  ${index === current && [way("milestone-now", "joint"), way("milestone-below")]}
</label>`;

const answer = (question, text) => text && html`<div><dt>${question}</dt> <dd>${text}</dd></div>`;

const panel = ({ delivery, index, t }) => {
  const names = t.project.history;
  return html`<article class="card delivery" data-delivery="${index}">
  <p class="delivery-date">${moment(delivery, t)}</p>
  <h3>${delivery.title}</h3>
  <dl class="answers">
    ${answer(delivery.planned ? names.expected : names.delivered, delivery.delivered)}
    ${answer(names.measured, delivery.measured)}
    ${answer(names.learned, delivery.learned)}
  </dl>
</article>`;
};

export function history({ t, other, project }) {
  const names = t.project.history;
  const current = project.history.findLastIndex((delivery) => !delivery.planned);
  return html`<section class="section history" id="${names.id}" data-alt="${other.project.history.id}" aria-labelledby="${names.id}-titulo">
  <div class="wrap">
    ${way("history-drop", "drop")}
    ${way("history-turn", "corner")}
    ${sectionHead(names)}
    <div class="milestones" role="radiogroup" aria-label="${names.choose}" style="--count: ${project.history.length}">
      ${way("milestones-start", "corner")}
      ${project.history.map((delivery, index) => point({ delivery, index, current, t }))}
    </div>
    <div class="deliveries">
      ${project.history.map((delivery, index) => panel({ delivery, index, t }))}
    </div>
  </div>
</section>`;
}
