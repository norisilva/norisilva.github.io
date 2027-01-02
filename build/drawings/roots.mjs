import { EXTERNAL } from "../../content/links.mjs";
import { html } from "../html.mjs";
import { polyline } from "./geometry.mjs";
import { glowLine, orb, svg } from "./svg.mjs";

const FRUIT_TONES = ["gold", "cool", "gold", "cool", "gold"];
const INSPIRATION_TONES = ["gold", "gold", "cool"];
const RIDGE = [[-24, 14], [-13, 0], [-8, 3], [2, -18], [10, -4], [14, -2], [25, 14]];
const VAULT_DEPTH = 6;
const BASELINE = 0.35;
const TARGET_HEIGHT = 40;
const BRANCH_WEIGHT = 0.9;
const RIDGE_WEIGHT = 0.65;

const WIDE = {
  name: "roots-wide",
  box: "0 0 1248 318",
  axis: 130,
  inspiration: { x: 170, gap: 72, label: -30, radius: 12 },
  merge: 370,
  impulse: { x: 600, radius: 15, chevron: 42 },
  legacy: { x: 830, radius: 15 },
  fruit: { x: 1010, gap: 50, arc: [0, 20, 28, 20, 0], label: 26, radius: 8 },
  vault: { scale: 1.15, label: 36, radius: 4.5, target: 200 },
  swell: { reach: 16, height: 15 },
  steps: { y: 300, x: [170, 600, 830] },
  text: 19,
  line: 2,
};

const NARROW = {
  name: "roots-narrow",
  box: "0 0 320 262",
  axis: 110,
  inspiration: { x: 75, gap: 46, label: -12, radius: 6 },
  merge: 98,
  impulse: { x: 118, radius: 7, chevron: 10 },
  legacy: { x: 147, radius: 7 },
  fruit: { x: 174, gap: 42, arc: [0, 3, 5, 3, 0], label: 12, radius: 4.5 },
  vault: { scale: 0.62, label: 18, radius: 2.6, target: 146 },
  swell: { reach: 4, height: 3 },
  steps: { y: 244, x: [41, 118, 184] },
  text: 15.5,
  line: 1.5,
};

const spread = (items, gap, axis) => items.map((_, index) => axis + (index - (items.length - 1) / 2) * gap);

function inspirationsOf(layout, labels) {
  const { name, axis, inspiration, merge, text, line } = layout;
  const middle = (inspiration.x + merge) / 2;
  const heights = spread(labels, inspiration.gap, axis);
  return html`${heights.map((y, index) => glowLine({ id: `${name}-inspiration-${index}`, path: `M${inspiration.x} ${y}C${middle} ${y} ${middle} ${axis} ${merge} ${axis}`, tone: INSPIRATION_TONES[index], width: line }))}
${heights.map((y, index) => orb({ x: inspiration.x, y, radius: inspiration.radius, tone: INSPIRATION_TONES[index] }))}
${labels.map((label, index) => html`<text class="roots-label roots-label--end" x="${inspiration.x + inspiration.label}" y="${heights[index] + text * BASELINE}" font-size="${text}">${label}</text>`)}`;
}

function journeyOf({ name, axis, merge, impulse, legacy, swell, line }) {
  const before = (merge + impulse.x) / 2;
  const after = (impulse.x + legacy.x) / 2;
  const rest = swell.reach * 2;
  const path = `M${merge} ${axis}C${before - swell.reach} ${axis} ${before - swell.reach} ${axis - swell.height} ${before} ${axis - swell.height}S${impulse.x - rest} ${axis} ${impulse.x} ${axis}S${after - swell.reach} ${axis + swell.height} ${after} ${axis + swell.height}S${legacy.x - rest} ${axis} ${legacy.x} ${axis}`;
  const chevron = (side) => polyline([[0.55, -1], [1.45, 0], [0.55, 1]].map(([x, y]) => [impulse.x + side * x * impulse.chevron, axis + y * impulse.chevron]));
  return html`${glowLine({ id: `${name}-journey`, path, tone: "gold", width: line })}
${[-1, 1].map((side, index) => glowLine({ id: `${name}-chevron-${index}`, path: chevron(side), tone: "cool", width: line }))}`;
}

function vaultOf({ name, vault, text, line }, { x, y }, { label, description }) {
  const ridge = polyline(RIDGE.map(([across, down]) => [x + across * vault.scale, y + down * vault.scale]));
  return html`<a class="roots-vault" href="${EXTERNAL.arcticVault}" aria-label="${description}">
<rect class="roots-target" x="${x + RIDGE[0][0] * vault.scale}" y="${y - TARGET_HEIGHT / 2}" width="${vault.target}" height="${TARGET_HEIGHT}"/>
<path class="roots-ice" d="${ridge}Z"/>
${glowLine({ id: `${name}-ridge`, path: ridge, tone: "cool", width: line * RIDGE_WEIGHT })}
${orb({ x, y: y + VAULT_DEPTH * vault.scale, radius: vault.radius, tone: "gold" })}
<text class="roots-label" x="${x + vault.label}" y="${y + text * BASELINE}" font-size="${text}">${label}</text>
</a>`;
}

function fruitsOf(layout, { fruits, vault, vaultName }) {
  const { name, axis, legacy, fruit, text, line } = layout;
  const places = spread(FRUIT_TONES, fruit.gap, axis).map((y, index) => ({ x: fruit.x + fruit.arc[index], y }));
  const end = places.at(-1);
  const branch = ({ x, y }, index) => {
    const reach = x - legacy.x;
    const landing = index === places.length - 1 ? y + VAULT_DEPTH * layout.vault.scale : y;
    return glowLine({ id: `${name}-fruit-${index}`, path: `M${legacy.x} ${axis}C${legacy.x + reach * 0.45} ${axis} ${legacy.x + reach * 0.4} ${y} ${x} ${landing}`, tone: FRUIT_TONES[index], width: line * BRANCH_WEIGHT });
  };
  return html`${places.map(branch)}
${fruits.map((label, index) => html`${orb({ ...places[index], radius: fruit.radius, tone: FRUIT_TONES[index] })}
<text class="roots-label" x="${places[index].x + fruit.label}" y="${places[index].y + text * BASELINE}" font-size="${text}">${label}</text>`)}
${vaultOf(layout, end, { label: vault, description: vaultName })}`;
}

const stepOf = ({ steps, text }, label, index) => html`<text class="roots-label roots-label--middle" x="${steps.x[index]}" y="${steps.y}" font-size="${text}">${label}</text>`;

function scene(layout, copy) {
  const [inspiration, impulse, legacy] = copy.steps.map((label, index) => stepOf(layout, label, index));
  return svg({
    box: layout.box,
    label: copy.diagram,
    role: "group",
    name: layout.name,
    body: html`${inspiration}
${inspirationsOf(layout, copy.inspirations)}
${impulse}
${journeyOf(layout)}
${legacy}
${fruitsOf(layout, copy)}
${[layout.impulse, layout.legacy].map(({ x, radius }) => orb({ x, y: layout.axis, radius, tone: "gold" }))}`,
  });
}

export const rootsDrawing = (copy) => html`${scene(WIDE, copy)}
${scene(NARROW, copy)}`;
