import { html } from "../html.mjs";
import { polar, polyline, range, round } from "./geometry.mjs";
import { glowLine, orb, svg } from "./svg.mjs";

const FULL_TURN = Math.PI * 2;

function sunray(index) {
  const angle = (index / 90) * FULL_TURN;
  const reach = 128 + ((index * 53) % 70);
  const limit = Math.sin(angle) > 0 ? 124 / Math.sin(angle) : reach;
  return polyline([polar(0, 0, 92 + ((index * 37) % 23), angle), polar(0, 0, Math.min(reach, limit), angle)]);
}

export const engineDrawing = () =>
  svg({
    box: "-200 -200 400 400",
    name: "engine-orb",
    body: html`${orb({ x: 0, y: 0, radius: 62, tone: "gold" })}
<path class="strand strand--warm" d="${range(90, sunray).join("")}"/>`,
  });

const ring = ({ x, reach }) => html`<ellipse class="ring" cx="${x}" rx="${round(reach * 0.26)}" ry="${reach}"/>
<ellipse class="ring ring--inner" cx="${x}" rx="${round(reach * 0.26 - 7)}" ry="${reach - 10}"/>`;

export const ringsDrawing = () =>
  svg({
    box: "-90 -200 180 400",
    name: "add-on-rings",
    body: html`${[{ x: -28, reach: 128 }, { x: 0, reach: 158 }, { x: 28, reach: 188 }].map(ring)}`,
  });

const SPLIT = { width: 610, height: 640, lens: 330 };

export const LENS_SHARE = (SPLIT.lens / SPLIT.width).toFixed(3);

const branch = (y) => `M358 300C470 300 490 ${y} 612 ${y}`;
const fan = range(46, (index) => {
  const y = 60 + (index / 45) * 520;
  return `M370 300C470 ${round(300 + (y - 300) * 0.25)} 510 ${round(y)} 610 ${round(y)}`;
});

export const splitDrawing = () => html`<svg class="drawing split" viewBox="0 0 ${SPLIT.width} ${SPLIT.height}" preserveAspectRatio="none" aria-hidden="true"><path class="strand strand--warm" d="${fan.slice(0, 19).join("")}"/>
<path class="strand strand--cool" d="${fan.slice(19).join("")}"/>
${glowLine({ id: "split-in", path: "M60 300H302", tone: "gold", width: 4.5 })}
${glowLine({ id: "split-third", path: branch(550), tone: "cool", width: 1.8 })}
${glowLine({ id: "split-second", path: branch(379), tone: "cool", width: 2.4 })}
${glowLine({ id: "split-main", path: branch(150), tone: "gold", width: 4 })}</svg>`;

function moon({ x, y, radius }, angle) {
  const [moonX, moonY] = [x + Math.cos(angle) * radius * 2.1, y + radius * 1.95 + Math.sin(angle) * radius * 0.8].map(round);
  return html`<path class="orbit" d="M${x} ${y}L${moonX} ${moonY}"/>
<circle class="moon" cx="${moonX}" cy="${moonY}" r="${round(radius * 0.14)}"/>
<circle class="orbit" cx="${moonX}" cy="${moonY}" r="${round(radius * 0.31)}"/>`;
}

export function subEngineDrawing({ name, tone, moons, width, height, radius }) {
  const heart = { x: round(width * 0.53), y: round(height * 0.43), radius };
  const entry = `M0 ${height / 2}C${round(width * 0.17)} ${height / 2} ${round(width * 0.26)} ${heart.y} ${round(heart.x - radius)} ${heart.y}`;
  return svg({
    box: `0 0 ${width} ${height}`,
    name: "pod-orb",
    body: html`<g class="light--${tone}">${[1, 0.72, 0.44].map((share) => html`<ellipse class="orbit" cx="${heart.x}" cy="${round(heart.y + radius * 1.95)}" rx="${round(radius * 3.05 * share)}" ry="${round(radius * 1.15 * share)}"/>`)}
${range(moons, (index) => moon(heart, (index / moons) * FULL_TURN - 1.1))}</g>
${glowLine({ id: `entry-${name}`, path: entry, tone, width: tone === "gold" ? 3.4 : 2 })}
${orb({ ...heart, tone })}`,
  });
}
