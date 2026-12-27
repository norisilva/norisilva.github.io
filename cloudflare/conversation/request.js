import { isCorporate } from "./corporate-email.js";

const SUBJECTS = Object.freeze(["talk", "mentoring", "research", "coffee", "other"]);
const LANGUAGES = Object.freeze(["pt", "en"]);
const EMAIL = /^[^\s@<>"]{1,64}@(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+[a-z]{2,24}$/;
const LENGTHS = Object.freeze({ name: [2, 80], company: [2, 120], message: [20, 600] });

export class Refusal extends Error {
  constructor(status, reason) {
    super(reason);
    this.status = status;
    this.reason = reason;
  }
}

const oneLine = (value) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "");

const fits = (value, [minimum, maximum]) => value.length >= minimum && value.length <= maximum;

export const mailboxOf = (email) => email.replace(/\+[^@]*/, "");

export function readRequest(body) {
  const { subject, language } = body;
  const [name, company, message] = [body.name, body.company, body.message].map(oneLine);
  const email = oneLine(body.email).toLowerCase();
  const isComplete = SUBJECTS.includes(subject) && LANGUAGES.includes(language) && EMAIL.test(email) && Object.entries({ name, company, message }).every(([field, value]) => fits(value, LENGTHS[field]));
  if (!isComplete) throw new Refusal(422, "invalid");
  if (!isCorporate(email)) throw new Refusal(422, "personal");
  return { subject, language, name, company, message, email };
}
