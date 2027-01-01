import { askForToken } from "./captcha.js";
import { Refusal, clearAddress, conversationService, receivedPass } from "./conversation-service.js";
import { conversationSteps } from "./conversation-steps.js";
import { readForm } from "./step-form.js";

const STAGES = Object.freeze({ choice: 0, repository: 0, affinity: 1, unfit: 1, reason: 2, plan: 2, person: 3, inbox: 3, review: 3, sent: 4 });
const PASS_NAME = "pedido";
const ITEM_STEPS = ["repository", "affinity"];
const PATHS = Object.freeze({ affinity: "read", plan: "use" });
const DETAILS = Object.freeze({ read: "reason", use: "plan" });

function startRequest(card) {
  const { endpoint, siteKey, answered, used } = card.dataset;
  const labels = { read: JSON.parse(card.dataset.readSteps), use: JSON.parse(card.dataset.useSteps) };
  const call = conversationService(endpoint);
  const steps = conversationSteps(card, STAGES);
  const request = { language: document.documentElement.lang.slice(0, 2), mode: "read" };
  let pass = "";
  let verification = new AbortController();

  function stepNamed(name) {
    if (name === "details") return DETAILS[request.mode];
    return ITEM_STEPS.includes(name) ? `${name}/${request.item}` : name;
  }
  const show = (name) => steps.show(stepNamed(name));
  const repositoryName = () => steps.stepOf(stepNamed("repository")).querySelector("h2").textContent;

  const offersCopy = () => Boolean(steps.stepOf(stepNamed("repository")).querySelector('[data-go="plan"]'));

  const isBusy = () => card.dataset.busy === "true";

  const recoveries = {
    expired() {
      clearAddress();
      show("choice");
    },
    cancelled: () => show("details"),
    unfit: () => show("affinity"),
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

  const showAnswers = (texts) => texts.forEach((text, stage) => steps.answer(stage, text));

  function choose(item) {
    if (item !== request.item) for (const name of Object.values(DETAILS)) steps.stepOf(name).reset();
    request.item = item;
    for (const base of card.querySelectorAll("[data-base]")) base.hidden = base.dataset.base !== item;
  }

  function take(mode) {
    request.mode = mode;
    steps.rename(labels[mode]);
    steps.answer(1, mode === "use" ? used : "");
    steps.answer(2, "");
  }

  function enter(name) {
    if (PATHS[name]) take(PATHS[name]);
    show(name);
  }

  const submissions = {
    async affinity(answers) {
      if (answers.use === "product" && offersCopy()) {
        enter("plan");
        return;
      }
      const { fits } = await call("access/fit", { item: request.item, answers });
      Object.assign(request, { answers });
      if (fits) steps.answer(1, answered);
      show(fits ? "reason" : "unfit");
    },
    async reason({ reason }) {
      Object.assign(request, { reason, agreed: true });
      steps.answer(2, reason);
      show("person");
    },
    async plan({ place, change }) {
      Object.assign(request, { place, change, agreed: true });
      steps.answer(2, place);
      show("person");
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
      show("inbox");
    },
    async review() {
      await call("access/request", { pass });
      show("sent");
    },
  };

  function submit(event) {
    event.preventDefault();
    if (isBusy()) return;
    const values = readForm(event.target, card.dataset.short);
    if (values) attempt(() => submissions[steps.current().split("/")[0]](values));
  }

  function pressLink(event, link) {
    if (isBusy()) event.preventDefault();
    else if (link.hash === location.hash) follow();
  }

  function press(event) {
    const link = event.target.closest('a[href^="#"]');
    if (link) {
      pressLink(event, link);
      return;
    }
    const go = event.target.closest("button")?.dataset.go;
    if (!go) return;
    if (isBusy()) {
      verification.abort(new Refusal("cancelled"));
      return;
    }
    enter(go);
  }

  function summarize(field, text) {
    const value = card.querySelector(`[data-summary="${field}"]`);
    value.textContent = text ?? "";
    value.parentElement.hidden = !text;
  }

  async function restore() {
    const confirmed = await call("access/pass", { pass });
    clearAddress();
    const { item, mode = "read", reason, place, change, name, company, email } = confirmed;
    choose(item);
    take(mode);
    const person = `${name}, ${company}`;
    showAnswers([repositoryName(), mode === "use" ? used : answered, reason ?? place, person]);
    for (const [field, text] of Object.entries({ repository: repositoryName(), reason, place, change, person, email })) summarize(field, text);
    show("review");
  }

  function openRepository(item) {
    choose(item);
    take("read");
    showAnswers([repositoryName(), "", "", ""]);
    show("repository");
  }

  function follow() {
    const received = receivedPass(PASS_NAME);
    if (received) {
      pass = received;
      attempt(restore);
      return;
    }
    if (isBusy()) return;
    const place = location.hash.slice(1);
    if (["", steps.stepOf("choice").id].includes(place)) show("choice");
    else if (steps.stepOf(`repository/${place}`)) openRepository(place);
  }

  card.addEventListener("submit", submit);
  card.addEventListener("click", press);
  addEventListener("hashchange", follow);
  card.dataset.busy = false;
  steps.place("choice");
  if (location.hash) follow();
}

startRequest(document.querySelector("[data-request]"));
