export function conversationSteps(card, stages) {
  let [current] = Object.keys(stages);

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
    email?.setAttribute("aria-invalid", String(reason === "personal"));
    if (reason === "personal") email.focus();
  }

  function reveal() {
    const room = innerHeight - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    card.scrollIntoView({ block: card.offsetHeight > room ? "start" : "nearest" });
  }

  function place(name) {
    current = name;
    for (const step of card.querySelectorAll("[data-step]")) step.hidden = step.dataset.step !== name;
    markTrail(stages[name.split("/")[0]]);
    notify("");
  }

  function show(name) {
    place(name);
    stepOf(name).querySelector("h2, h3").focus({ preventScroll: true });
    reveal();
  }

  function rename(labels) {
    card.querySelectorAll("[data-trail] span").forEach((label, index) => {
      label.textContent = labels[index];
    });
  }

  function answer(stage, text) {
    card.querySelectorAll("[data-answer]")[stage].textContent = text;
  }

  return { stepOf, place, show, reveal, notify, rename, answer, current: () => current };
}
