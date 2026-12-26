export const STORAGE_KEY = "ns:prefs";

export const OPTIONS = Object.freeze({
  theme: Object.freeze(["dark", "light", "system"]),
  contrast: Object.freeze(["standard", "more"]),
  motion: Object.freeze(["auto", "reduced"]),
  scale: Object.freeze(["100", "112", "125"]),
});

export const DEFAULTS = Object.freeze({ theme: "dark", contrast: "standard", motion: "auto", scale: "100" });

const isChoice = (name, value) => Object.hasOwn(OPTIONS, name) && OPTIONS[name].includes(value);

export function sanitize(raw) {
  const stored = raw !== null && typeof raw === "object" ? raw : {};
  return Object.fromEntries(Object.keys(OPTIONS).filter((name) => isChoice(name, stored[name])).map((name) => [name, stored[name]]));
}

export function withChoice(chosen, name, value) {
  return isChoice(name, value) ? { ...chosen, [name]: value } : chosen;
}

export function nextValue(prefs, name) {
  if (!Object.hasOwn(OPTIONS, name)) return "";
  const choices = OPTIONS[name];
  return choices[(choices.indexOf(prefs[name]) + 1) % choices.length];
}

export function resolve(chosen, { prefersMoreContrast }) {
  return { ...DEFAULTS, ...(prefersMoreContrast ? { contrast: "more" } : {}), ...chosen };
}
