import { oneLine } from "../request.js";

const BRASILIA_SUFFIX = ":00-03:00";
const BRASILIA_OFFSET = -3 * 60 * 60 * 1000;
const CONTROL = /(?!\s)\p{Cc}/gu;
const ID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/;
const INSTANT = /^\d{13}$/;
const EMAIL = /^[a-z\d._%+'-]{1,64}@(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+[a-z]{2,24}$/;
const TEAMS_HOST = /^(?:[a-z\d-]+\.)*teams\.(?:microsoft|live)\.com$/;
export const LONGEST = Object.freeze({ title: 120, address: 1000, note: 600 });
const FIELDS = Object.freeze(["id", "created", "title", "guests", "date", "time", "minutes", "place", "address", "note"]);

export const MOST_GUESTS = 10;

export const MINUTES = Object.freeze(["30", "45", "60", "90"]);

export class Mistake extends Error {}

function expect(isValid, message) {
  if (!isValid) throw new Mistake(message);
}

function teamsLink(address) {
  const url = URL.canParse(address) ? new URL(address) : null;
  expect(url?.protocol === "https:" && !url.username && !url.password && TEAMS_HOST.test(url.hostname), "Cole o link da reunião do Teams.");
  return url.href;
}

function writtenPlace(address) {
  expect(address, "Escreva o local.");
  return address;
}

const PLACES = Object.freeze({
  teams: teamsLink,
  whatsapp: (_address, number) => `WhatsApp: https://wa.me/${number}`,
  other: writtenPlace,
});

function readGuests(text) {
  const guests = [...new Set(text.toLowerCase().split(/[\s,;]+/).filter(Boolean))];
  expect(guests.length > 0 && guests.length <= MOST_GUESTS, `Informe de 1 a ${MOST_GUESTS} e-mails.`);
  const wrong = guests.find((email) => !EMAIL.test(email));
  expect(!wrong, `Confira este e-mail: ${wrong}`);
  return guests;
}

function readStart({ date, time }, now) {
  const start = Date.parse(`${date}T${time}${BRASILIA_SUFFIX}`);
  const isReal = !Number.isNaN(start) && new Date(start + BRASILIA_OFFSET).toISOString().startsWith(`${date}T${time}`);
  expect(isReal, "Confira o dia e a hora.");
  expect(start > now, "Este horário já passou.");
  return start;
}

export const blankForm = (id, now) => ({ ...Object.fromEntries(FIELDS.map((name) => [name, ""])), id, created: String(now), minutes: MINUTES[0], place: "teams" });

export const readForm = (form) => Object.fromEntries(FIELDS.map((name) => [name, String(form.get(name) ?? "")]));

export function readInvite(form, { now, number }) {
  const [title, address, note] = ["title", "address", "note"].map((name) => oneLine(form[name].replace(CONTROL, "")));
  expect(ID.test(form.id) && INSTANT.test(form.created), "Abra a página de novo e repita o convite.");
  expect(title && title.length <= LONGEST.title, `Escreva o assunto, com até ${LONGEST.title} letras.`);
  expect(address.length <= LONGEST.address && note.length <= LONGEST.note, "O texto passou do tamanho.");
  expect(MINUTES.includes(form.minutes), "Escolha a duração.");
  expect(Object.hasOwn(PLACES, form.place), "Escolha o local.");
  return {
    id: form.id,
    created: Number(form.created),
    title,
    note,
    guests: readGuests(form.guests),
    start: readStart(form, now),
    minutes: Number(form.minutes),
    place: PLACES[form.place](address, number),
  };
}
