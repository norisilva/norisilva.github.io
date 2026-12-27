import { WIDE_SCREEN, paintWhenNear } from "./painter.js";
import { isMotionReduced } from "./preferences.js";

const BURSTS = Object.freeze({
  hero: { fans: [[228, 398]], count: 1500, reaching: 0.2, spread: 900, coreRadius: 34, waviness: 1 },
  project: { fans: [[222, 352]], count: 900, reaching: 0.24, spread: 760, coreRadius: 34, waviness: 0.55 },
  closing: {
    fans: [
      [171, 189],
      [-9, 9],
    ],
    count: 960,
    reaching: 0.2,
    spread: 900,
    coreRadius: 24,
    waviness: 0.22,
  },
});

function describeBurst(canvas, area, isFirst) {
  const heart = canvas.parentElement.querySelector("[data-core]").getBoundingClientRect();
  const settings = BURSTS[canvas.dataset.burst];
  const isNarrow = area.width < WIDE_SCREEN;
  return {
    ...settings,
    isBirth: isFirst && canvas.dataset.burst === "hero" && !isMotionReduced(),
    count: isNarrow ? Math.round(settings.count / 3) : settings.count,
    spread: isNarrow ? settings.spread * 0.6 : settings.spread,
    coreRadius: Math.min(settings.coreRadius, heart.width / 2),
    origin: { x: heart.left + heart.width / 2 - area.left, y: heart.top + heart.height / 2 - area.top },
  };
}

export const paintBursts = () => paintWhenNear(document.querySelectorAll("canvas[data-burst]"), import.meta.resolve("./burst-worker.js"), describeBurst);
