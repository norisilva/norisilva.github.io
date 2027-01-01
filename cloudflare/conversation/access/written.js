import { isCompanyLike, isNameLike, makesSense } from "../../../assets/js/sense.js";
import { Refusal } from "../refusal.js";
import { readPerson, readText } from "../request.js";

function demandClear(isClear) {
  if (!isClear) throw new Refusal(422, "vague");
}

export function readClearText(text) {
  const message = readText(text);
  demandClear(makesSense(message));
  return message;
}

export function readClearPerson(body) {
  const person = readPerson(body);
  demandClear(isNameLike(person.name) && isCompanyLike(person.company));
  return person;
}
