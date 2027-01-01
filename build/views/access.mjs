import { EXTERNAL } from "../../content/links.mjs";
import { CONVERSATION } from "../../content/partnership.mjs";
import { html } from "../html.mjs";
import { chips } from "./components.mjs";
import { sectionLink } from "./menu.mjs";
import { back, dataTexts, formStep, notice, personFields, step, submit, trail } from "./steps.mjs";

const CHOICE_ID = "repositorios";
const PERSON_ID = "pedido";
const TECHNOLOGIES_SHOWN = 3;

const heading = (title) => html`<h2 tabindex="-1">${title}</h2>`;

const part = (title, body) => html`<div>
  <h3>${title}</h3>
  ${body}
</div>`;

const pick = (href, { title, summary }) => html`<a class="pick" href="${href}"><strong>${title}</strong> <small>${summary}</small></a>`;

const choiceStep = ({ texts: { choice }, repositories }) => step({
  name: "choice",
  id: CHOICE_ID,
  heading: heading(choice.title),
  isOpen: true,
  body: html`<div class="picks picks--three">
    ${repositories.map(({ item, name, technologies }) => pick(`#${item}`, { title: name, summary: technologies.slice(0, TECHNOLOGIES_SHOWN).join(", ") }))}
  </div>
  ${notice()}`,
});

const repositoryStep = ({ repository: labels, deal }, { item, name, summary, technologies, helps, finds }) => step({
  name: `repository/${item}`,
  id: item,
  heading: heading(name),
  isOpen: true,
  body: html`<p>${summary}</p>
  <div class="about">
    ${part(labels.technologies, chips(technologies))}
    ${part(labels.helps, html`<p>${helps}</p>`)}
    ${part(labels.finds, html`<p>${finds}</p>`)}
    ${part(labels.deal, html`<p>${deal}</p>`)}
  </div>
  <div class="step-actions needs-js"><button class="button button--primary" type="button" data-go="affinity">${labels.begin}</button> <a class="quiet" href="#${CHOICE_ID}">${labels.others}</a></div>`,
});

const question = ({ id, title, options }, index) => html`<fieldset class="question">
  <legend>${index + 1}. ${title}</legend>
  <div class="options">
    ${Object.entries(options).map(([value, label]) => html`<label class="option"><input type="radio" name="${id}" value="${value}" required> ${label}</label>`)}
  </div>
</fieldset>`;

const affinityStep = ({ affinity, ui }, { item, questions }) => formStep({
  name: `affinity/${item}`,
  heading: heading(affinity.title),
  body: html`${questions.map(question)}
  ${notice()}
  <div class="step-actions">${submit(ui.next)} ${back(ui, "repository")}</div>`,
});

const unfitStep = ({ t, texts: { unfit, ui }, repositories }) => step({
  name: "unfit",
  heading: heading(unfit.title),
  body: html`<p>${repositories.map(({ item, base }) => html`<span data-base="${item}" hidden>${base}</span>`)} ${unfit.text}</p>
  <div class="picks">
    ${pick(EXTERNAL.medium, unfit.options.articles)}
    ${pick(sectionLink(t, "partnership"), unfit.options.mentoring)}
    ${pick(`#${CHOICE_ID}`, unfit.options.repositories)}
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
    ${summaryRow("repository", review.repository)}
    ${summaryRow("reason", review.reason)}
    ${summaryRow("person", review.person)}
    ${summaryRow("email", review.email)}
  </dl>
  ${notice()}
  <div class="step-actions">${submit(review.submit)}</div>`,
});

const sentStep = ({ texts: { sent } }) => step({ name: "sent", heading: heading(sent.title), body: html`<p>${sent.text}</p>` });

const SHARED_STEPS = [unfitStep, reasonStep, personStep, inboxStep, reviewStep, sentStep];

export const accessPage = ({ t, texts, repositories }) => html`<section class="section access" aria-labelledby="acesso-titulo">
  <div class="wrap">
    <h1 id="acesso-titulo">${texts.heading}</h1>
    <p class="lede">${texts.lede}</p>
    <p class="without-script">${texts.withoutScript}</p>
    <div class="card request" data-request data-site-key="${CONVERSATION.siteKey}" data-endpoint="${CONVERSATION.endpoint}" data-answered="${texts.affinity.answered}" ${dataTexts(texts.reasons)}>
      ${trail(texts)}
      <div class="steps">
        ${choiceStep({ texts, repositories })}
        ${[repositoryStep, affinityStep].map((view) => repositories.map((repository) => view(texts, repository)))}
        ${SHARED_STEPS.map((view) => view({ t, texts, repositories }))}
      </div>
    </div>
  </div>
</section>`;
