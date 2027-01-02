import { classes, html } from "../html.mjs";
import { round } from "./geometry.mjs";

export function svg({ box, label, role = "img", name = "", body }) {
  const naming = label ? html`role="${role}" aria-label="${label}"` : html`aria-hidden="true"`;
  return html`<svg class="${classes("drawing", name)}" viewBox="${box}" ${naming}>${body}</svg>`;
}

export const luminous = (tone, body) => html`<g class="luminous luminous--${tone}">${body}</g>`;

const BEAM_LAYERS = [
  [88, 0.016],
  [70, 0.022],
  [54, 0.03],
  [40, 0.042],
  [28, 0.06],
  [19, 0.085],
  [12, 0.14],
  [8, 0.24],
];

export const beamStrokes = (reference) => html`<g class="beam-halo">${BEAM_LAYERS.map(([width, opacity]) => html`<use href="#${reference}" stroke-width="${width}" stroke-opacity="${opacity}"/>`)}</g>
<use class="beam-edge" href="#${reference}"/>
<use class="beam-core" href="#${reference}"/>`;

const GLOW_LAYERS = [
  [9, 0.045],
  [6.5, 0.07],
  [4.4, 0.12],
  [2.8, 0.24],
];

export const glowLine = ({ id, path, tone, width, trait }) => html`<g class="${classes(`light--${tone}`, trait && `glow--${trait}`)}"><defs><path id="${id}" d="${path}"/></defs>
${GLOW_LAYERS.map(([spread, opacity]) => html`<use class="glow-halo" href="#${id}" stroke-width="${round(width * spread)}" stroke-opacity="${opacity}"/>`)}
<use class="glow-edge" href="#${id}" stroke-width="${round(width * 1.6)}"/>
<use class="glow-heart" href="#${id}" stroke-width="${round(width * 0.7)}"/></g>`;

const gradient = (id, tone, stops) => html`<radialGradient id="${id}-${tone}" class="light--${tone}">${stops.map(([offset, name]) => html`<stop class="${name}" offset="${offset}"/>`)}</radialGradient>`;

const LENS_STOPS = [[0, "lens-heart"], [0.34, "lens-heart"], [0.62, "lens-middle"], [1, "lens-rim"]];
const POOL_STOPS = [[0, "pool-heart"], [0.4, "pool-middle"], [1, "pool-rim"]];
const FLARE_STOPS = [[0, "lens-heart"], [0.18, "lens-heart"], [0.4, "pool-heart"], [1, "pool-rim"]];

export const lightSource = () => html`<svg class="light-source" width="0" height="0" aria-hidden="true"><defs>
${["gold", "cool"].map((tone) => [gradient("lens", tone, LENS_STOPS), gradient("pool", tone, POOL_STOPS), gradient("flare", tone, FLARE_STOPS)])}
</defs></svg>`;

const lit = (name, tone, x, y, radius) => html`<circle class="lit" cx="${round(x)}" cy="${round(y)}" r="${round(radius)}" fill="url(#${name}-${tone})"/>`;

export const flare = ({ x, y, radius, tone }) => lit("flare", tone, x, y, radius);

export const orb = ({ x, y, radius, tone }) => html`<g class="light--${tone}">${lit("pool", tone, x, y, radius * 4.2)}
<circle class="orb-ring orb-ring--far" cx="${x}" cy="${y}" r="${round(radius * 1.55)}"/>
<circle class="orb-ring" cx="${x}" cy="${y}" r="${round(radius * 1.2)}"/>
${lit("lens", tone, x, y, radius)}</g>`;
