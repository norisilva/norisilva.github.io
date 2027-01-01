const COMMON = new Set(
  `a o e de da do das dos em no na nos nas um uma que com para pra por sobre como se meu minha nosso nossa meus nossos eu vc voce ele isso esse este quero queria preciso ver ler usar aprender estudar entender conhecer mais ou ao ser ter tem sou uso trabalho nao ja la
  the an and of to in on for with my our we i is are it this that how want need learn study understand see read use from about more or be have`.split(/\s+/),
);
const KEYBOARD_RUN = /asdf|qwer|zxcv|hjkl|lkjh|uiop|poiu/;
const COMMON_ENDING = /.{3}(?:cao|coes|mente|dade|dades|ando|endo|indo|agem|ing|tion|tions|ment)$/;
const ECHO = /(?<!\p{L})(\p{L}+)(?:[^\p{L}]+\1(?!\p{L})){2}/iu;
const REPEATED_LETTER = /(.)\1{2}/;
const CROWDED_CONSONANTS = /[bcdfghjklmnpqrstvwxz]{6}/;
const SHORT_WORD = 4;
const SHORT_NAME = 5;
const FEWEST_WORDS = 4;
const MOST_MASHED = 0.2;
const FEWEST_READABLE = 0.4;
const FEWEST_DISTINCT = 0.5;

const wordsIn = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().match(/\p{L}+/gu) ?? [];

const isLatin = (word) => /^[a-z]+$/.test(word);

const isReadable = (word) => !isLatin(word) || (/[aeiouy]/.test(word) && !CROWDED_CONSONANTS.test(word) && !REPEATED_LETTER.test(word) && !KEYBOARD_RUN.test(word));

const isCommon = (word) => COMMON.has(word) || COMMON_ENDING.test(word);

const isMashed = (word) => word.length > SHORT_WORD && !isReadable(word);

const isInvented = (word) => KEYBOARD_RUN.test(word) || /(.)\1{3}/.test(word) || (isLatin(word) && word.length > SHORT_NAME && !/[aeiouy]/.test(word));

const shareOf = (words, rule) => words.filter(rule).length / words.length;

export function makesSense(text) {
  const words = wordsIn(text);
  const distinct = new Set(words);
  return (
    distinct.size >= FEWEST_WORDS &&
    distinct.size / words.length >= FEWEST_DISTINCT &&
    !ECHO.test(text.normalize("NFC")) &&
    !words.some((word) => KEYBOARD_RUN.test(word)) &&
    words.some(isCommon) &&
    shareOf(words, isReadable) >= FEWEST_READABLE &&
    shareOf(words, isMashed) <= MOST_MASHED
  );
}

export function isNameLike(name) {
  const words = wordsIn(name);
  return words.length > 0 && !words.some(isInvented);
}

export const isCompanyLike = (company) => /^\d+$/.test(company) || isNameLike(company);
