const NO_MATCH = Number.POSITIVE_INFINITY;

export const fold = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

function wordScore(entry, word) {
  if (entry.label.startsWith(word)) return 0;
  if (entry.words.some((labelWord) => labelWord.startsWith(word))) return 1;
  if (entry.label.includes(word)) return 2;
  if (entry.group.includes(word)) return 3;
  return NO_MATCH;
}

function scoreOf(item, queryWords) {
  const label = fold(item.label);
  const entry = { label, words: [...label.split(/[^a-z0-9]+/), ...label.replaceAll("-", "").split(/\s+/)], group: fold(item.group) };
  return queryWords.reduce((total, word) => total + wordScore(entry, word), 0);
}

export function rank(items, query) {
  const queryWords = fold(query).split(/\s+/).filter(Boolean);
  if (queryWords.length === 0) return [...items];
  return items
    .map((item) => ({ item, score: scoreOf(item, queryWords) }))
    .filter(({ score }) => score !== NO_MATCH)
    .sort((first, second) => first.score - second.score)
    .map(({ item }) => item);
}
