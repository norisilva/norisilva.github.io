import { isCorporate } from "./corporate-email.js";
import { Refusal } from "./refusal.js";

const SUBJECTS = Object.freeze(["talk", "mentoring", "research", "coffee", "other"]);
const LANGUAGES = Object.freeze(["pt", "en"]);
const EMAIL = /^[^\s@<>"]{1,64}@(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+[a-z]{2,24}$/;
const LENGTHS = Object.freeze({ name: [2, 80], company: [2, 120], message: [20, 600] });

export const oneLine = (value) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "");

const fits = (value, [minimum, maximum]) => value.length >= minimum && value.length <= maximum;

export const mailboxOf = (email) => email.replace(/\+[^@]*/, "");

export function demand(isValid) {
  if (!isValid) throw new Refusal(422, "invalid");
}

export function readLanguage({ language }) {
  demand(LANGUAGES.includes(language));
  return language;
}

export function readText(text) {
  const message = oneLine(text);
  demand(fits(message, LENGTHS.message));
  return message;
}

export function readPerson(body) {
  const [name, company] = [body.name, body.company].map(oneLine);
  const email = oneLine(body.email).toLowerCase();
  demand(EMAIL.test(email) && fits(name, LENGTHS.name) && fits(company, LENGTHS.company));
  if (!isCorporate(email)) throw new Refusal(422, "personal");
  return { name, company, email };
}

export function readRequest(body) {
  const { subject } = body;
  demand(SUBJECTS.includes(subject));
  return { subject, language: readLanguage(body), message: readText(body.message), ...readPerson(body) };
}
