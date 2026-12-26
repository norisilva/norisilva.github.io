import { WIDE_SCREEN, paintWhenNear } from "./painter.js";

const describeTerrain = (_canvas, { width }) => ({ rows: width < WIDE_SCREEN ? 76 : 170 });

export const paintTerrain = () => paintWhenNear(document.querySelectorAll("canvas[data-terrain]"), import.meta.resolve("./terrain-worker.js"), describeTerrain);
