import { OPEN_PATHS } from "../../content/access.mjs";
import { CONVERSATION } from "../../content/partnership.mjs";
import { html } from "../html.mjs";
import { chips } from "./components.mjs";
import { sectionLink } from "./menu.mjs";
import { back, dataTexts, formStep, notice, personFields, step, submit, trail } from "./steps.mjs";

const PERSON_ID = "pedido";

const heading = (title) => html`<h2 tabindex="-1">${title}</h2>`;

const part = (title, body) => html`<div>
  <h3>${title}</h3>
  ${body}
</div>`;

const repositoryStep = ({ texts: { repository: labels, deal }, repository }) => step({
  name: "repository",
  heading: heading(repository.name),
  isOpen: true,
  body: html`<p>${repository.summary}</p>
  <div class="about">
    ${part(labels.technologies, chips(repository.technologies))}
    ${part(labels.helps, html`<p>${repository.helps}</p>`)}
    ${part(labels.finds, html`<p>${repository.finds}</p>`)}
    ${part(labels.deal, html`<p>${deal}</p>`)}
  </div>
  ${notice()}
  <div class="step-actions needs-js"><button class="button button--primary" type="button" data-go="affinity">${labels.begin}</button></div>`,
});

const question = ({ id, title, options }, index) => html`<fieldset class="question">
  <legend>${index + 1}. ${title}</legend>
  <div class="options">
    ${Object.entries(options).map(([value, label]) => html`<label class="option"><input type="radio" name="${id}" value="${value}" required> ${label}</label>`)}
  </div>
</fieldset>`;

const affinityStep = ({ texts: { affinity, ui }, repository }) => formStep({
  name: "affinity",
  heading: heading(affinity.title),
  body: html`${repository.questions.map(question)}
  ${notice()}
  <div class="step-actions">${submit(ui.next)} ${back(ui, "repository")}</div>`,
});

const suggestion = (href, { title, summary }) => html`<a class="pick" href="${href}"><strong>${title}</strong> <small>${summary}</small></a>`;

const unfitStep = ({ t, texts: { unfit, ui }, repository }) => step({
  name: "unfit",
  heading: heading(unfit.title),
  body: html`<p>${repository.base} ${unfit.text}</p>
  <div class="picks">
    ${suggestion(OPEN_PATHS.articles, unfit.options.articles)}
    ${suggestion(sectionLink(t, "partnership"), unfit.options.mentoring)}
    ${suggestion(OPEN_PATHS.repositories, unfit.options.repositories)}
  </div>
  <div class="step-actions">${back(ui, "affinity")}</div>`,
});

const reasonStep = ({ texts: { reason, ui } }) => formStep({
  name: "reason",
  heading: heading(reason.title),
  body: html`<label class="field">${reason.label}
    <textarea name="reason" rows="4" minlength="20" maxlength="600" required></textarea>
  </label>
  <label class="agreement"><input type="checkbox" name="agreed" required> ${reason.agreement}</label>
  <div class="step-actions">${submit(ui.next)} ${back(ui, "affinity")}</div>`,
});

const personStep = ({ texts: { person, ui } }) => formStep({
  name: "person",
  heading: heading(person.title),
  body: html`${personFields({ id: PERSON_ID, person })}
  <div class="step-actions">${submit(person.submit)} ${back(ui, "reason")}</div>`,
});

const inboxStep = ({ texts: { inbox } }) => step({
  name: "inbox",
  heading: heading(inbox.title),
  body: html`<p>${inbox.before} <strong data-email></strong>. ${inbox.after}</p>
  <div class="step-actions">${back(inbox, "person")}</div>`,
});

const summaryRow = (name, label) => html`<div><dt>${label}</dt> <dd data-summary="${name}"></dd></div>`;

const reviewStep = ({ texts: { review } }) => formStep({
  name: "review",
  heading: heading(review.title),
  body: html`<dl class="summary">
    ${summaryRow("reason", review.reason)}
    ${summaryRow("person", review.person)}
    ${summaryRow("email", review.email)}
  </dl>
  ${notice()}
  <div class="step-actions">${submit(review.submit)}</div>`,
});

const sentStep = ({ texts: { sent } }) => step({ name: "sent", heading: heading(sent.title), body: html`<p>${sent.text}</p>` });

const STEPS = [repositoryStep, affinityStep, unfitStep, reasonStep, personStep, inboxStep, reviewStep, sentStep];

export const accessPage = ({ t, texts, item, repository }) => html`<section class="section access" aria-labelledby="acesso-titulo">
  <div class="wrap">
    <h1 id="acesso-titulo">${texts.heading}</h1>
    <p class="lede">${texts.lede}</p>
    <p class="without-script">${texts.withoutScript}</p>
    <div class="card request" data-request data-item="${item}" data-site-key="${CONVERSATION.siteKey}" data-endpoint="${CONVERSATION.endpoint}" data-answered="${texts.affinity.answered}" ${dataTexts(texts.reasons)}>
      ${trail(texts)}
      <div class="steps">
        ${STEPS.map((view) => view({ t, texts, repository }))}
      </div>
    </div>
  </div>
</section>`;
