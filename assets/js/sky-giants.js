import { GALILEAN_MOONS, moonAt, orbitAt } from "./astronomy.js";
import { drawPulse } from "./sky-pulse.js";
import { labelMoment, presence, ramp } from "./sky-timeline.js";

const FULL_TURN = Math.PI * 2;
const BIRTH_PULSE_SECONDS = 3.4;
const YEAR_SECONDS = 9;
const HEAD_START = 1.2;
const SLICES = 10;
const FARTHEST_MOON = 26.3;
const MOONS_STILL_SECONDS = 3.4;
const DAYS_PER_SECOND = 0.517;
const MOON_SLOPE = 0.12;
const DIMMED = 0.68;

const moved = ({ x, y }, by) => ({ x: x + by.x, y: y + by.y });
const dimmedNetwork = (time, end) => 1 - DIMMED * presence(time, end + 0.4, [0, 1.6]);

function nameGiant(brush, { title, font }, text, time, end, from) {
  brush.label(text, title, font, labelMoment(time, from, presence(time, end, [from, from + 1])));
}

export function lemaitre({ brush, layout, text, time, end }) {
  drawPulse(brush, layout, time - 0.5, BIRTH_PULSE_SECONDS);
  nameGiant(brush, layout, text, time, end, 2.4);
  return 1;
}

export function kepler({ brush, layout, text, time, end }) {
  const { core, orbit, size } = layout;
  const { line, spark } = brush.colors;
  const alpha = presence(time, end);
  const planetAt = (mean) => moved(core, orbitAt(orbit, mean));
  const arc = (from, to, steps) => Array.from({ length: steps + 1 }, (_, step) => planetAt(from + ((to - from) * step) / steps));
  const start = (HEAD_START / YEAR_SECONDS) * FULL_TURN;
  const now = start + (time / YEAR_SECONDS) * FULL_TURN;
  const share = FULL_TURN / SLICES;

  brush.line(arc(start, start + FULL_TURN * ramp(time, 0.2, 2.4), 160), 1.2 * size, line, 0.75 * alpha);
  for (let slice = 0; slice < SLICES; slice += 2) {
    const from = slice * share;
    if (now < from || time < 1) continue;
    const age = Math.max(0, now - from - share) / share;
    const strength = ramp(now, from, from + share) ** 0.3 * Math.max(0.35, 1 - age * 0.12);
    brush.slice(core, arc(from, Math.min(from + share, now), 24), spark, 0.42 * alpha * strength);
  }
  brush.body(planetAt(now), 4 * size, alpha);
  nameGiant(brush, layout, text, time, end, 1.6);
  return dimmedNetwork(time, end);
}

export function galileo({ brush, layout, text, time, end }) {
  const { core, moonReach, moonSpread, size } = layout;
  const days = Math.max(0, time - MOONS_STILL_SECONDS) * DAYS_PER_SECOND;
  GALILEAN_MOONS.forEach((moon, index) => {
    const { across, isInFront } = moonAt(moon, days);
    const x = Math.sign(across) * moonReach * (Math.abs(across) / FARTHEST_MOON) ** moonSpread;
    if (!isInFront && Math.abs(x) < core.radius) return;
    const lit = ramp(time, 0.8 + index * 0.25, 1.6 + index * 0.25);
    brush.body(moved(core, { x, y: x * MOON_SLOPE }), (index === 1 ? 3.1 : 3.6) * size, lit * presence(time, end));
  });
  nameGiant(brush, layout, text, time, end, 1.6);
  return dimmedNetwork(time, end);
}
