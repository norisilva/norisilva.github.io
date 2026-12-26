const CORNERS = new Set(["corner", "drop", "joint"]);

const isCorner = (point) => CORNERS.has(point?.shape);
const number = (value) => Number(value.toFixed(2));
const pair = ({ x, y }) => `${number(x)} ${number(y)}`;
const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

function towards(from, to, length) {
  const ratio = length / (distance(from, to) || 1);
  return { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio };
}

function alignDrops(waypoints) {
  return waypoints.reduce((aligned, point) => {
    const x = point.shape === "drop" ? aligned.at(-1).x : point.x;
    return [...aligned, { ...point, x }];
  }, []);
}

function curve(pen, target) {
  const middle = (pen.y + target.y) / 2;
  return { pen: target, command: `C${pair({ x: pen.x, y: middle })} ${pair({ x: target.x, y: middle })} ${pair(target)}` };
}

function corner(previous, point, next, radius) {
  const exit = isCorner(next) ? next : { x: point.x, y: next.y };
  const reach = point.shape === "joint" ? 0 : Math.min(radius, distance(previous, point) / 2, distance(point, exit) / 2);
  const pen = towards(point, exit, reach);
  return { pen, command: `L${pair(towards(point, previous, reach))}Q${pair(point)} ${pair(pen)}` };
}

export function beamPath(waypoints, radius) {
  if (waypoints.length < 2) return "";
  const points = alignDrops(waypoints);
  let pen = points[0];
  let path = `M${pair(pen)}`;
  points.slice(1).forEach((point, index) => {
    const next = points[index + 2];
    if (point.shape === "start") {
      pen = point;
      path += `M${pair(point)}`;
      return;
    }
    const step = isCorner(point) && next ? corner(points[index], point, next, radius) : curve(pen, point);
    pen = step.pen;
    path += step.command;
  });
  return path;
}
