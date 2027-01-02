const TAB_STEPS = Object.freeze({ ArrowRight: 1, ArrowLeft: -1 });
const EDGE = 2;

const tabsOf = (tab) => [...tab.parentElement.children];

function selectTab(tab) {
  for (const other of tabsOf(tab)) {
    const isCurrent = other === tab;
    other.setAttribute("aria-selected", String(isCurrent));
    other.tabIndex = isCurrent ? 0 : -1;
    document.getElementById(other.getAttribute("aria-controls")).toggleAttribute("data-current", isCurrent);
  }
}

function moveAmongTabs(event) {
  const step = TAB_STEPS[event.key];
  if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  const tabs = tabsOf(event.target);
  const next = tabs.at((tabs.indexOf(event.target) + step) % tabs.length);
  selectTab(next);
  next.focus();
}

function chooseTab({ target }) {
  const tab = target.closest('[role="tab"]');
  if (tab) selectTab(tab);
}

export function showPanelOf(target) {
  const panel = target.closest('[role="tabpanel"]');
  const tab = panel ? document.getElementById(panel.getAttribute("aria-labelledby")) : target;
  if (tab.role === "tab") selectTab(tab);
}

export function toggleFold(button) {
  const isOpen = document.getElementById(button.getAttribute("aria-controls")).toggleAttribute("data-unfolded");
  button.setAttribute("aria-expanded", String(isOpen));
}

function followRail(rail) {
  const buttons = rail.parentElement.querySelectorAll("[data-slide]");
  const refresh = () => {
    const room = rail.scrollWidth - rail.clientWidth;
    const atStart = rail.scrollLeft <= EDGE;
    const atEnd = rail.scrollLeft >= room - EDGE;
    rail.tabIndex = room > EDGE ? 0 : -1;
    for (const button of buttons) button.setAttribute("aria-disabled", String(Number(button.dataset.slide) < 0 ? atStart : atEnd));
  };
  rail.addEventListener("scroll", refresh, { passive: true });
  new ResizeObserver(refresh).observe(rail);
}

function slideRail({ target }) {
  const button = target.closest("[data-slide]");
  if (!button) return;
  const rail = button.closest(".rail-area").firstElementChild;
  rail.scrollBy({ left: Number(button.dataset.slide) * rail.children[1].offsetWidth });
}

export function prepareExploring() {
  for (const list of document.querySelectorAll('[role="tablist"]')) {
    list.addEventListener("click", chooseTab);
    list.addEventListener("keydown", moveAmongTabs);
  }
  document.querySelectorAll("[data-rail]").forEach(followRail);
  document.addEventListener("click", slideRail);
}
