import { REPOSITORIES } from "../../../content/repositories.mjs";
import { demand } from "../request.js";

const ENOUGH = 2;

export function readAnswers({ item, answers }, answerKey) {
  demand(typeof item === "string" && Object.hasOwn(REPOSITORIES, item) && Object.hasOwn(answerKey, item));
  const { questions } = REPOSITORIES[item].pt;
  demand(questions.every(({ id, options }) => typeof answers?.[id] === "string" && Object.hasOwn(options, answers[id])));
  return { item, answers: Object.fromEntries(questions.map(({ id }) => [id, answers[id]])) };
}

export const matchesIn = ({ item, answers = {} }, answerKey) => Object.entries(answers).filter(([id, answer]) => answerKey[item]?.[id]?.includes(answer)).length;

export const hasAffinity = (request, answerKey) => matchesIn(request, answerKey) >= ENOUGH;
