import { selectTab } from "./explore.js";
import { rank } from "./search.js";

const dialog = document.querySelector("dialog[data-palette]");
const input = dialog.querySelector("input");
const list = dialog.querySelector('[role="listbox"]');
const emptyNote = dialog.querySelector("[data-empty]");
const commands = dialog.querySelector("template").content.querySelectorAll("[data-find]");

const KEY_STEPS = Object.freeze({ ArrowDown: 1, ArrowUp: -1 });

const isSupported = ({ dataset }) => !dataset.supports || CSS.supports(dataset.supports);

const entries = groupByFirstAppearance(
  [...[...commands].filter(isSupported), ...document.querySelectorAll("[data-find]")].map((source) => ({
    label: source.textContent.trim(),
    group: source.dataset.find,
    source,
  })),
);

let pageActions = {};

let shown = [];
let activeIndex = 0;

function groupByFirstAppearance(all) {
  const order = [...new Set(all.map((entry) => entry.group))];
  return all.toSorted((first, second) => order.indexOf(first.group) - order.indexOf(second.group));
}

function toOption(entry, index) {
  const option = document.createElement("li");
  const label = document.createElement("span");
  const group = document.createElement("span");
  option.id = `${list.id}-${index}`;
  option.setAttribute("role", "option");
  label.textContent = entry.label;
  group.textContent = entry.group;
  group.className = "palette-group";
  option.append(label, " ", group);
  return option;
}

function setActive(index) {
  const options = [...list.children];
  if (options.length === 0) {
    input.removeAttribute("aria-activedescendant");
    return;
  }
  activeIndex = (index + options.length) % options.length;
  options.forEach((option, position) => option.setAttribute("aria-selected", String(position === activeIndex)));
  input.setAttribute("aria-activedescendant", options[activeIndex].id);
  options[activeIndex].scrollIntoView({ block: "nearest" });
}

function render() {
  shown = rank(entries, input.value);
  list.replaceChildren(...shown.map(toOption));
  const isEmpty = shown.length === 0;
  input.setAttribute("aria-expanded", String(!isEmpty));
  emptyNote.textContent = isEmpty ? emptyNote.dataset.empty : "";
  setActive(0);
}

function reveal(target) {
  for (let drawer = target.closest("details"); drawer; drawer = drawer.parentElement?.closest("details")) drawer.open = true;
  if (target.role === "tab") selectTab(target);
  if (target.tabIndex < 0) target.tabIndex = -1;
  target.scrollIntoView({ block: "start" });
  target.focus({ preventScroll: true });
}

function choose(entry) {
  if (!entry) return;
  const { source } = entry;
  const action = source.dataset.action ?? "";
  dialog.close();
  if (source.isConnected) reveal(source);
  else if (Object.hasOwn(pageActions, action)) pageActions[action](source);
  else if (source instanceof HTMLAnchorElement) location.assign(source.href);
}

input.addEventListener("input", render);

input.addEventListener("keydown", (event) => {
  if (event.isComposing) return;
  if (event.key === "Enter") {
    event.preventDefault();
    choose(shown[activeIndex]);
  } else if (Object.hasOwn(KEY_STEPS, event.key)) {
    event.preventDefault();
    setActive(activeIndex + KEY_STEPS[event.key]);
  }
});
list.addEventListener("mousedown", (event) => event.preventDefault());

list.addEventListener("click", ({ target }) => {
  const option = target instanceof Element ? target.closest('[role="option"]') : null;
  if (option) choose(shown[[...list.children].indexOf(option)]);
});
let pressedBackdrop = false;
dialog.addEventListener("pointerdown", ({ target }) => {
  pressedBackdrop = target === dialog;
});
dialog.addEventListener("click", ({ target }) => {
  if (target === dialog && pressedBackdrop) dialog.close();
});

export function openPalette(actions) {
  if (dialog.open) return;
  pageActions = actions;
  input.value = "";
  dialog.showModal();
  render();
}
