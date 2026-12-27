const WIDE_REM = 70;
const ORBIT_SPAN = 1.42;

const clampBetween = (value, low, high) => Math.min(Math.max(value, low), Math.max(low, high));

function wideLayout({ width, rem, core, words, below }) {
  const [left, right] = [words.right + 2 * rem, width - 1.5 * rem];
  const boxWidth = Math.min(27.5 * rem, right - left);
  const middle = clampBetween(core.x + 4.7 * rem, left + boxWidth / 2, right - boxWidth / 2);
  return {
    size: rem / 16,
    font: 0.94 * rem,
    pen: 0.875 * rem,
    sun: 0.94 * rem,
    box: { x: middle, y: core.y - 17.8 * rem, width: boxWidth, height: 16.5 * rem },
    caption: { x: middle, drop: 1.9 * rem },
    quote: { x: middle, y: core.y - 8.4 * rem, size: 1.2 * rem, veil: 0.9, startsAt: 3.4 },
    title: { x: core.x + 7.8 * rem, y: core.y + 9.25 * rem },
    orbit: { reach: Math.min(10.75 * rem, (right - core.x) / ORBIT_SPAN), eccentricity: 0.58, tilt: -0.62 },
    moonReach: Math.min(14.4 * rem, right - core.x),
    moonSpread: 1,
    ringReach: 32.5 * rem,
    shore: { x: Math.max(words.right, below) + 2 * rem, y: core.y },
  };
}

function compactLayout({ width, rem, core, header, words }) {
  const [left, right] = [2.75 * rem, core.x - core.radius - 1.9 * rem];
  const middle = (left + right) / 2;
  return {
    size: (0.72 * rem) / 16,
    font: 0.75 * rem,
    pen: 0.5 * rem,
    sun: 0.44 * rem,
    box: { x: middle, y: header + 2.3 * rem, width: Math.min(11 * rem, right - left), height: 4.3 * rem },
    caption: { x: middle - 0.7 * rem, drop: 1.3 * rem, room: right - 0.75 * rem },
    quote: { x: middle - 0.7 * rem, y: header + 1.6 * rem, size: 0.95 * rem, room: right - 0.75 * rem, veil: 0.5, startsAt: 6.8, isAlone: true },
    title: { x: left + 4 * rem, y: header + 1.1 * rem },
    orbit: { reach: 5.6 * rem, eccentricity: 0.5, tilt: 3.02 },
    moonReach: Math.min(6.5 * rem, width - core.x - 0.4 * rem),
    moonSpread: 0.45,
    ringReach: 14.4 * rem,
    shore: { x: core.x, y: words.top - 0.5 * rem },
  };
}

export function layoutSky(screen) {
  const isWide = screen.width >= WIDE_REM * screen.rem;
  return { isWide, core: screen.core, ...(isWide ? wideLayout(screen) : compactLayout(screen)) };
}
