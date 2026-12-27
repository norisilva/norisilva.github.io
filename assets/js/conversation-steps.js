const STAGES = Object.freeze({ subject: 0, message: 1, person: 2, inbox: 2, choice: 3, times: 3, "message-sent": 4, "booking-sent": 4 });

export function conversationSteps(card) {
  let current = "subject";

  const stepOf = (name) => card.querySelector(`[data-step="${name}"]`);

  function markTrail(reached) {
    card.querySelectorAll("[data-trail]").forEach((stage, index) => {
      stage.dataset.trail = index < reached ? "done" : index === reached ? "now" : "next";
      stage.setAttribute("aria-current", index === reached ? "step" : "false");
    });
  }

  function notify(reason) {
    const place = stepOf(current).querySelector("[data-status]");
    if (place) place.textContent = card.dataset[reason] ?? "";
    const email = card.querySelector('[name="email"]');
    email.setAttribute("aria-invalid", String(reason === "personal"));
    if (reason === "personal") email.focus();
  }

  function reveal() {
    const room = innerHeight - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    card.scrollIntoView({ block: card.offsetHeight > room ? "start" : "nearest" });
  }

  function show(name) {
    current = name;
    for (const step of card.querySelectorAll("[data-step]")) step.hidden = step.dataset.step !== name;
    markTrail(STAGES[name]);
    notify("");
    stepOf(name).querySelector("h3").focus({ preventScroll: true });
    reveal();
  }

  function answer(stage, text) {
    card.querySelectorAll("[data-answer]")[stage].textContent = text;
  }

  return { stepOf, show, reveal, notify, answer, current: () => current };
}
