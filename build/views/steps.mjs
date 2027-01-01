import { html } from "../html.mjs";

export const dataTexts = (texts) => Object.entries(texts).map(([name, text]) => html`data-${name}="${text}"`);

export const back = ({ back: label }, target) => html`<button class="quiet" type="button" data-go="${target}">${label}</button>`;
export const submit = (label) => html`<button class="button button--primary" type="submit">${label}</button>`;
export const notice = (id) => html`<p class="conversation-notice" ${id && html`id="${id}"`} role="alert" data-status></p>`;

export const step = ({ name, id, heading, body, isOpen = false }) => html`<div class="step" ${id && html`id="${id}"`} data-step="${name}" ${!isOpen && html`hidden`}>
  ${heading}
  ${body}
</div>`;

export const formStep = ({ name, heading, body }) => html`<form class="step" data-step="${name}" novalidate hidden>
  ${heading}
  ${body}
</form>`;

export const input = ({ name, label, type = "text", autocomplete, length, describedBy }) => html`<label class="field field--${name}">${label}
  <input name="${name}" type="${type}" autocomplete="${autocomplete}" minlength="${length[0]}" maxlength="${length[1]}" required ${describedBy && html`aria-describedby="${describedBy}"`}>
</label>`;

export const personFields = ({ id, person }) => html`<div class="fields">
    ${input({ name: "name", label: person.name, autocomplete: "name", length: [2, 80] })}
    ${input({ name: "company", label: person.company, autocomplete: "organization", length: [2, 120] })}
    ${input({ name: "email", label: person.email, type: "email", autocomplete: "email", length: [6, 254], describedBy: `${id}-nota ${id}-aviso` })}
  </div>
  <p class="conversation-note" id="${id}-nota">${person.note}</p>
  ${notice(`${id}-aviso`)}
  <div class="challenge" data-challenge></div>`;

export const trail = ({ steps, stepsLabel, channels }) => html`<ol class="trail" aria-label="${stepsLabel}">
  ${steps.map((label, index) => html`<li data-trail="${index === 0 ? "now" : "next"}" ${index === 0 && html`aria-current="step"`}><span>${label}</span> <strong data-answer>${index === steps.length - 1 && channels}</strong></li>`)}
</ol>`;
