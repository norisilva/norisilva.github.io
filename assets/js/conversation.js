import { askForToken } from "./captcha.js";
import { Refusal, clearAddress, conversationService, receivedPass } from "./conversation-service.js";
import { conversationSteps } from "./conversation-steps.js";
import { dayOf, hourOf, timesList, whenIs } from "./conversation-times.js";

const oneLine = (text) => text.replace(/\s+/g, " ").trim();

export function startConversation(card) {
  const call = conversationService(card.dataset.endpoint);
  const steps = conversationSteps(card);
  const times = timesList(steps.stepOf("times"));
  const request = { language: document.documentElement.lang.slice(0, 2) };
  let pass = "";
  let verification = new AbortController();

  const setBusy = (isBusy) => {
    card.dataset.busy = isBusy;
  };
  const isBusy = () => card.dataset.busy === "true";

  async function offerTimes() {
    const { starts } = await call("openings", { pass });
    times.offer(starts);
    steps.show("times");
  }

  const recoveries = {
    async expired() {
      clearAddress();
      steps.show("subject");
    },
    cancelled: async () => steps.show("message"),
    taken: offerTimes,
  };

  async function explain(error) {
    const reason = error instanceof Refusal ? error.message : "failed";
    try {
      await recoveries[reason]?.();
      steps.notify(reason);
    } catch (failure) {
      await explain(failure);
    }
  }

  async function attempt(task) {
    setBusy(true);
    steps.notify("");
    await task().catch(explain);
    setBusy(false);
  }

  const channels = {
    times: offerTimes,
    async whatsapp() {
      const { url } = await call("whatsapp", { pass });
      location.assign(url);
    },
    async message() {
      await call("message", { pass });
      steps.answer(3, card.querySelector('[data-channel="message"] strong').textContent);
      steps.show("message-sent");
    },
  };

  const submissions = {
    async message({ message }) {
      Object.assign(request, { message });
      steps.answer(1, message);
      steps.show("person");
    },
    async person(person) {
      Object.assign(request, person);
      steps.answer(2, `${person.name}, ${person.company}`);
      verification = new AbortController();
      const token = await askForToken({
        place: card.querySelector("[data-challenge]"),
        siteKey: card.dataset.siteKey,
        onInteraction: () => steps.notify("interaction"),
        signal: verification.signal,
      });
      await call("confirmation", { ...request, token });
      card.querySelector("[data-email]").textContent = person.email;
      steps.show("inbox");
    },
    async times({ start }) {
      await call("booking", { pass, start });
      steps.answer(3, `${dayOf(start)}, ${hourOf(start)}`);
      steps.stepOf("booking-sent").querySelector("[data-when]").textContent = `${whenIs(start)}.`;
      steps.show("booking-sent");
    },
  };

  function chooseSubject(subject) {
    request.subject = subject;
    steps.answer(0, card.querySelector(`[data-subject="${subject}"] strong`).textContent);
    const title = steps.stepOf("message").querySelector("h3");
    title.textContent = title.dataset[subject];
  }

  function checkLength(field) {
    const isShort = oneLine(field.value).length < field.minLength;
    field.setCustomValidity(isShort ? card.dataset.short : "");
  }

  function submit(event) {
    event.preventDefault();
    const form = event.target;
    if (isBusy()) return;
    for (const field of form.elements) checkLength(field);
    if (!form.reportValidity()) return;
    const values = Object.fromEntries([...new FormData(form)].map(([name, value]) => [name, oneLine(value)]));
    attempt(() => submissions[steps.current()](values));
  }

  function press({ target }) {
    const button = target.closest("button");
    if (!button) return;
    const { subject, channel, go, more } = button.dataset;
    if (isBusy()) {
      if (go) verification.abort(new Refusal("cancelled"));
      return;
    }
    if (subject) {
      chooseSubject(subject);
      steps.show("message");
    }
    if (channel) attempt(channels[channel]);
    if (go) steps.show(go);
    if (more !== undefined) times.reveal();
  }

  async function restore() {
    const { subject, message, name, company, email } = await call("pass", { pass });
    clearAddress();
    chooseSubject(subject);
    steps.answer(1, message);
    steps.answer(2, `${name}, ${company}`);
    for (const [field, value] of Object.entries({ message, name, company, email })) card.querySelector(`[name="${field}"]`).value = value;
    steps.show("choice");
  }

  function resume() {
    const received = receivedPass();
    if (!received) return;
    pass = received;
    attempt(restore);
    steps.reveal();
  }

  card.addEventListener("submit", submit);
  card.addEventListener("click", press);
  addEventListener("hashchange", resume);
  setBusy(false);
  resume();
}
