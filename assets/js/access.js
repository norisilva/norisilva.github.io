import { askForToken } from "./captcha.js";
import { Refusal, clearAddress, conversationService, receivedPass } from "./conversation-service.js";
import { conversationSteps } from "./conversation-steps.js";
import { readForm } from "./step-form.js";

const STAGES = Object.freeze({ repository: 0, affinity: 1, unfit: 1, reason: 2, person: 3, inbox: 3, review: 3, sent: 4 });
const PASS_NAME = "pedido";

function startRequest(card) {
  const { item, endpoint, siteKey, answered } = card.dataset;
  const call = conversationService(endpoint);
  const steps = conversationSteps(card, STAGES);
  const request = { language: document.documentElement.lang.slice(0, 2), item };
  const repositoryName = steps.stepOf("repository").querySelector("h2").textContent;
  let pass = "";
  let verification = new AbortController();

  const isBusy = () => card.dataset.busy === "true";

  const recoveries = {
    expired() {
      clearAddress();
      steps.show("repository");
    },
    cancelled: () => steps.show("reason"),
    unfit: () => steps.show("affinity"),
  };

  function explain(error) {
    const reason = error instanceof Refusal ? error.message : "failed";
    recoveries[reason]?.();
    steps.notify(reason);
  }

  async function attempt(task) {
    card.dataset.busy = true;
    steps.notify("");
    await task().catch(explain);
    card.dataset.busy = false;
  }

  const showAnswers = ({ reason, name, company }) => [repositoryName, answered, reason, `${name}, ${company}`].forEach((text, stage) => steps.answer(stage, text));

  const submissions = {
    async affinity(answers) {
      const { fits } = await call("access/fit", { item, answers });
      Object.assign(request, { answers });
      if (fits) steps.answer(1, answered);
      steps.show(fits ? "reason" : "unfit");
    },
    async reason({ reason }) {
      Object.assign(request, { reason, agreed: true });
      steps.answer(2, reason);
      steps.show("person");
    },
    async person(person) {
      Object.assign(request, person);
      steps.answer(3, `${person.name}, ${person.company}`);
      verification = new AbortController();
      const token = await askForToken({
        place: card.querySelector("[data-challenge]"),
        siteKey,
        onInteraction: () => steps.notify("interaction"),
        signal: verification.signal,
      });
      await call("access/confirmation", { ...request, token });
      card.querySelector("[data-email]").textContent = person.email;
      steps.show("inbox");
    },
    async review() {
      await call("access/request", { pass });
      steps.show("sent");
    },
  };

  function submit(event) {
    event.preventDefault();
    if (isBusy()) return;
    const values = readForm(event.target, card.dataset.short);
    if (values) attempt(() => submissions[steps.current()](values));
  }

  function press({ target }) {
    const go = target.closest("button")?.dataset.go;
    if (!go) return;
    if (isBusy()) {
      verification.abort(new Refusal("cancelled"));
      return;
    }
    if (go === "affinity") steps.answer(0, repositoryName);
    steps.show(go);
  }

  async function restore() {
    const confirmed = await call("access/pass", { pass });
    clearAddress();
    showAnswers(confirmed);
    const { reason, name, company, email } = confirmed;
    for (const [field, text] of Object.entries({ reason, person: `${name}, ${company}`, email })) card.querySelector(`[data-summary="${field}"]`).textContent = text;
    steps.show("review");
  }

  function resume() {
    const received = receivedPass(PASS_NAME);
    if (!received) return;
    pass = received;
    attempt(restore);
  }

  card.addEventListener("submit", submit);
  card.addEventListener("click", press);
  addEventListener("hashchange", resume);
  card.dataset.busy = false;
  resume();
}

startRequest(document.querySelector("[data-request]"));
