import { EXTERNAL } from "../../../content/links.mjs";
import { CONVERSATION } from "../../../content/partnership.mjs";
import { html } from "../../html.mjs";
import { core, outline, way } from "../components.mjs";
import { back, dataTexts, formStep, notice, personFields, step, submit, trail } from "../steps.mjs";

const SUBJECTS = ["talk", "mentoring", "research"];
const OPEN_SUBJECTS = ["coffee", "other"];
const CHANNELS = ["whatsapp", "times", "message"];

const pickContent = ({ title, summary }) => html`<strong>${title}</strong> <small>${summary}</small>`;
const pickSubject = (value, option) => html`<button class="pick" type="button" data-subject="${value}">${pickContent(option)}</button>`;
const pickChannel = (value, option) => html`<button class="pick" type="button" data-channel="${value}">${pickContent(option)}</button>`;

const heading = ({ title, titles = {} }) => html`<h3 tabindex="-1" ${dataTexts(titles)}>${title}</h3>`;

const subjectStep = ({ subject, accessPath }) => step({
  name: "subject",
  heading: heading(subject),
  isOpen: true,
  body: html`<p>${subject.note}</p>
  <div class="picks">
    ${SUBJECTS.map((value) => pickSubject(value, subject.options[value]))}
    <a class="pick" href="${accessPath}">${pickContent(subject.options.openSource)}</a>
    ${OPEN_SUBJECTS.map((value) => pickSubject(value, subject.options[value]))}
  </div>
  ${notice()}`,
});

const messageStep = ({ message, ui }) => formStep({
  name: "message",
  heading: heading({ title: message.titles.talk, titles: message.titles }),
  body: html`<label class="field">${message.label}
    <textarea name="message" rows="4" minlength="20" maxlength="600" required></textarea>
  </label>
  <div class="step-actions">${submit(ui.next)} ${back(ui, "subject")}</div>`,
});

const personStep = ({ id, person, ui }) => formStep({
  name: "person",
  heading: heading(person),
  body: html`${personFields({ id, person })}
  <div class="step-actions">${submit(person.submit)} ${back(ui, "message")}</div>`,
});

const inboxStep = ({ inbox }) => step({
  name: "inbox",
  heading: heading(inbox),
  body: html`<p>${inbox.before} <strong data-email></strong>. ${inbox.after}</p>
  <div class="step-actions">${back({ back: inbox.back }, "person")}</div>`,
});

const choiceStep = ({ choice }) => step({
  name: "choice",
  heading: heading(choice),
  body: html`<div class="picks picks--three">
    ${CHANNELS.map((value) => pickChannel(value, choice.options[value]))}
  </div>
  ${notice()}`,
});

const timesStep = ({ times, ui }) => formStep({
  name: "times",
  heading: heading(times),
  body: html`<p>${times.note}</p>
  <div class="picks picks--three" role="radiogroup" aria-label="${times.title}" data-times data-empty="${times.empty}"></div>
  <template data-time><label class="pick"><input type="radio" name="start" required> <strong data-day></strong> <small data-hour></small></label></template>
  ${notice()}
  <div class="step-actions">${submit(times.submit)} <button class="quiet" type="button" data-more>${times.more}</button> ${back(ui, "choice")}</div>`,
});

const doneStep = (name, { title, text }) => step({ name, heading: heading({ title }), body: html`<p><span data-when></span> ${text}</p>` });

const conversationCard = ({ id, conversation }, accessPath) => {
  const content = { id, ...conversation };
  return html`<div class="card conversation" data-conversation data-site-key="${CONVERSATION.siteKey}" data-endpoint="${CONVERSATION.endpoint}" ${dataTexts(conversation.reasons)}>
  <div class="actions">${outline(EXTERNAL.linkedin, "LinkedIn")} ${outline(EXTERNAL.github, "GitHub")}</div>
  ${trail(content)}
  <div class="steps needs-js">
    ${[subjectStep, messageStep, personStep, inboxStep, choiceStep, timesStep].map((view) => view({ ...content, accessPath }))}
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
    ${conversationCard(t.partnership, t.accessPath)}
  </div>
</section>`;
