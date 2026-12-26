const link = document.querySelector("a[data-switch-language]");

function currentSection() {
  const sections = [...document.querySelectorAll("section[data-alt]")];
  const atPageEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  if (atPageEnd) return sections.at(-1);
  return sections.findLast((section) => section.getBoundingClientRect().top <= innerHeight / 3);
}

export const switchLanguage = () => link?.click();

export function keepPlaceOnLanguageSwitch() {
  link?.addEventListener("click", () => {
    link.hash = scrollY > 0 ? (currentSection()?.dataset.alt ?? "") : "";
  });
}
