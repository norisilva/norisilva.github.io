import { html } from "../html.mjs";

const parts = (date) => date.split("-").map(Number);

const moment = (date, text) => html`<time datetime="${date}">${text}</time>`;

export function shortDate(date, { lang, project }) {
  const [year, month, day] = parts(date);
  const name = project.history.months[month - 1];
  return moment(date, lang === "en" ? `${name} ${day}, ${year}` : `${day} ${name} ${year}`);
}

export const longDate = (date, { lang }) => moment(date, new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" }).format(new Date(date)));
