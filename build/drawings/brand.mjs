import { html } from "../html.mjs";
import { range, round } from "./geometry.mjs";

const THREADS = 4;

function thread(index) {
  const share = index / (THREADS - 1);
  const start = round(21.5 + share * 17.5);
  return `M15 ${start}C${round(25 + share * 2)} ${round(start + 3)} ${round(38 - share * 2)} ${round(41 + share * 5)} 49 50`;
}

export const BRAND_PATHS = {
  origin: "M15 51V14",
  way: "M15 14C24 18 38 40 49 50V14",
  threads: range(THREADS, thread),
};

export const brandMark = () => html`<svg class="mark" viewBox="9 8 46 48" aria-hidden="true">
<g class="mark-origin"><path class="mark-threads" d="${BRAND_PATHS.threads.join("")}"/><path d="${BRAND_PATHS.origin}"/></g>
<g class="mark-way"><path d="${BRAND_PATHS.way}"/><path class="mark-heart" d="${BRAND_PATHS.way}"/></g>
</svg>`;
