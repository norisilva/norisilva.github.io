export const round = (value) => Number(value.toFixed(1));

export const range = (count, make) => Array.from({ length: count }, (_, index) => make(index));

export const polyline = (points) => `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}`;

export const polar = (x, y, radius, angle) => [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];

export const hexagon = (x, y, radius) => `${polyline(range(6, (side) => polar(x, y, radius, (side * Math.PI) / 3)))}Z`;

export const sample = (from, to, step, curve) => range(Math.floor((to - from) / step) + 1, (index) => [from + index * step, curve(from + index * step)]);

export const chunk = (items, size) => range(Math.ceil(items.length / size), (index) => items.slice(index * size, (index + 1) * size));

const catmullRom = ([a, b, c, d], t) => b.map((_, axis) => 0.5 * (2 * b[axis] + (c[axis] - a[axis]) * t + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t ** 2 + (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * t ** 3));

export function spline(points, steps, { closed = false } = {}) {
  const count = points.length;
  const at = (index) => (closed ? points[(index + count) % count] : points[Math.min(Math.max(index, 0), count - 1)]);
  const spans = range(closed ? count : count - 1, (span) => range(steps, (step) => catmullRom([-1, 0, 1, 2].map((offset) => at(span + offset)), step / steps))).flat();
  return closed ? spans : [...spans, points.at(-1)];
}

export const straight = (points, steps) => [...points.slice(0, -1).flatMap((point, index) => range(steps, (step) => point.map((value, axis) => value + ((points[index + 1][axis] - value) * step) / steps))), points.at(-1)];
