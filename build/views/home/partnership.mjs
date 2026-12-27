import { EXTERNAL } from "../../../content/links.mjs";
import { CONVERSATION } from "../../../content/partnership.mjs";
import { html } from "../../html.mjs";
import { core, outline, way } from "../components.mjs";

const SUBJECTS = ["talk", "mentoring", "research"];
const OPEN_SUBJECTS = ["coffee", "other"];
const CHANNELS = ["whatsapp", "times", "message"];

const dataTexts = (texts) => Object.entries(texts).map(([name, text]) => html`data-${name}="${text}"`);

const pickContent = ({ title, summary }) => html`<strong>${title}</strong> <small>${summary}</small>`;
const pickSubject = (value, option) => html`<button class="pick" type="button" data-subject="${value}">${pickContent(option)}</button>`;
const pickChannel = (value, option) => html`<button class="pick" type="button" data-channel="${value}">${pickContent(option)}</button>`;

const back = ({ back: label }, target) => html`<button class="quiet" type="button" data-go="${target}">${label}</button>`;
const submit = (label) => html`<button class="button button--primary" type="submit">${label}</button>`;
const notice = (id) => html`<p class="conversation-notice" ${id && html`id="${id}"`} role="alert" data-status></p>`;

const heading = ({ title, titles = {} }) => html`<h3 tabindex="-1" ${dataTexts(titles)}>${title}</h3>`;

const step = ({ name, body, isOpen = false, ...titles }) => html`<div class="step" data-step="${name}" ${!isOpen && html`hidden`}>
  ${heading(titles)}
  ${body}
</div>`;

const formStep = ({ name, body, ...titles }) => html`<form class="step" data-step="${name}" novalidate hidden>
  ${heading(titles)}
  ${body}
</form>`;

const input = ({ name, label, type = "text", autocomplete, length, describedBy }) => html`<label class="field field--${name}">${label}
  <input name="${name}" type="${type}" autocomplete="${autocomplete}" minlength="${length[0]}" maxlength="${length[1]}" required ${describedBy && html`aria-describedby="${describedBy}"`}>
</label>`;

const subjectStep = ({ subject }) => step({
  name: "subject",
  title: subject.title,
  isOpen: true,
  body: html`<p>${subject.note}</p>
  <div class="picks">
    ${SUBJECTS.map((value) => pickSubject(value, subject.options[value]))}
    <a class="pick" href="${EXTERNAL.repositories}">${pickContent(subject.options.openSource)}</a>
    ${OPEN_SUBJECTS.map((value) => pickSubject(value, subject.options[value]))}
  </div>
  ${notice()}`,
});

const messageStep = ({ message, ui }) => formStep({
  name: "message",
  title: message.titles.talk,
  titles: message.titles,
  body: html`<label class="field">${message.label}
    <textarea name="message" rows="4" minlength="20" maxlength="600" required></textarea>
  </label>
  <div class="step-actions">${submit(ui.next)} ${back(ui, "subject")}</div>`,
});

const personStep = ({ id, person, ui }) => formStep({
  name: "person",
  title: person.title,
  body: html`<div class="fields">
    ${input({ name: "name", label: person.name, autocomplete: "name", length: [2, 80] })}
    ${input({ name: "company", label: person.company, autocomplete: "organization", length: [2, 120] })}
    ${input({ name: "email", label: person.email, type: "email", autocomplete: "email", length: [6, 254], describedBy: `${id}-nota ${id}-aviso` })}
  </div>
  <p class="conversation-note" id="${id}-nota">${person.note}</p>
  ${notice(`${id}-aviso`)}
  <div class="challenge" data-challenge></div>
  <div class="step-actions">${submit(person.submit)} ${back(ui, "message")}</div>`,
});

const inboxStep = ({ inbox }) => step({
  name: "inbox",
  title: inbox.title,
  body: html`<p>${inbox.before} <strong data-email></strong>. ${inbox.after}</p>
  <div class="step-actions">${back({ back: inbox.back }, "person")}</div>`,
});

const choiceStep = ({ choice }) => step({
  name: "choice",
  title: choice.title,
  body: html`<div class="picks picks--three">
    ${CHANNELS.map((value) => pickChannel(value, choice.options[value]))}
  </div>
  ${notice()}`,
});

const timesStep = ({ times, ui }) => formStep({
  name: "times",
  title: times.title,
  body: html`<p>${times.note}</p>
  <div class="picks picks--three" role="radiogroup" aria-label="${times.title}" data-times data-empty="${times.empty}"></div>
  <template data-time><label class="pick"><input type="radio" name="start" required> <strong data-day></strong> <small data-hour></small></label></template>
  ${notice()}
  <div class="step-actions">${submit(times.submit)} <button class="quiet" type="button" data-more>${times.more}</button> ${back(ui, "choice")}</div>`,
});

const doneStep = (name, { title, text }) => step({ name, title, body: html`<p><span data-when></span> ${text}</p>` });

const trail = ({ steps, stepsLabel, channels }) => html`<ol class="trail" aria-label="${stepsLabel}">
  ${steps.map((label, index) => html`<li data-trail="${index === 0 ? "now" : "next"}" ${index === 0 && html`aria-current="step"`}><span>${label}</span> <strong data-answer>${index === steps.length - 1 && channels}</strong></li>`)}
</ol>`;

const conversationCard = ({ id, conversation }) => {
  const content = { id, ...conversation };
  return html`<div class="card conversation" data-conversation data-site-key="${CONVERSATION.siteKey}" data-endpoint="${CONVERSATION.endpoint}" ${dataTexts(conversation.reasons)}>
  <div class="actions">${outline(EXTERNAL.linkedin, "LinkedIn")} ${outline(EXTERNAL.github, "GitHub")}</div>
  ${trail(content)}
  <div class="steps needs-js">
    ${[subjectStep, messageStep, personStep, inboxStep, choiceStep, timesStep].map((view) => view(content))}
    ${doneStep("message-sent", content.messageSent)}
    ${doneStep("booking-sent", content.bookingSent)}
  </div>
</div>`;
};

export const partnership = ({ t, other }) => html`<section class="section partnership" id="${t.partnership.id}" data-alt="${other.partnership.id}" aria-labelledby="${t.partnership.id}-titulo">
  <canvas class="burst" data-burst="closing" aria-hidden="true"></canvas>
  ${way("rail")}
  ${core()}
  <div class="wrap">
    <h2 id="${t.partnership.id}-titulo">${t.partnership.title}</h2>
    <p class="lede">${t.partnership.lede}</p>
    ${conversationCard(t.partnership)}
  </div>
</section>`;
