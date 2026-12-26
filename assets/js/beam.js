import { beamPath } from "./beam-path.js";

const CORNER_RADIUS = 76;

const isRendered = (mark) => mark.getClientRects().length > 0;

function centerWithin(mark, origin) {
  const box = mark.getBoundingClientRect();
  return { x: box.left + box.width / 2 - origin.left, y: box.top + box.height / 2 - origin.top, shape: mark.dataset.way };
}

export function drawBeam() {
  const frame = document.querySelector("[data-beam]");
  if (!frame) return;
  const ray = frame.querySelector("[data-ray]");
  const marks = [...document.querySelectorAll("[data-way]")];

  const draw = () => {
    const origin = frame.getBoundingClientRect();
    const waypoints = marks.filter(isRendered).map((mark) => centerWithin(mark, origin));
    ray.setAttribute("d", beamPath(waypoints, CORNER_RADIUS));
  };

  new ResizeObserver(draw).observe(frame);
  document.fonts.ready.then(draw);
}
