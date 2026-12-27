const TIMES_AT_ONCE = 6;
const TIME_ZONE = "America/Sao_Paulo";

const formatted = (options) => {
  const format = new Intl.DateTimeFormat(document.documentElement.lang, { ...options, timeZone: TIME_ZONE });
  return (start) => {
    const text = format.format(new Date(start));
    return text[0].toUpperCase() + text.slice(1);
  };
};
const shortDay = formatted({ weekday: "short", day: "numeric", month: "short" });

export const dayOf = (start) => shortDay(start).replace(/\.|\bde /g, "");
export const hourOf = formatted({ hour: "numeric", minute: "2-digit" });
export const whenIs = formatted({ weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });

export function timesList(step) {
  const list = step.querySelector("[data-times]");
  const model = step.querySelector("[data-time]");
  const more = step.querySelector("[data-more]");

  function option(start, index) {
    const choice = model.content.cloneNode(true);
    choice.querySelector("input").value = start;
    choice.querySelector("[data-day]").textContent = dayOf(start);
    choice.querySelector("[data-hour]").textContent = hourOf(start);
    choice.querySelector("label").hidden = index >= TIMES_AT_ONCE;
    return choice;
  }

  function offer(starts) {
    list.replaceChildren(...starts.map(option));
    if (starts.length === 0) list.textContent = list.dataset.empty;
    step.querySelector('[type="submit"]').hidden = starts.length === 0;
    more.hidden = starts.length <= TIMES_AT_ONCE;
  }

  function reveal() {
    const later = list.querySelectorAll("[hidden]");
    for (const choice of later) choice.hidden = false;
    more.hidden = true;
    later[0].querySelector("input").focus();
  }

  return { offer, reveal };
}
