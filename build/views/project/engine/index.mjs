import { lightSource } from "../../../drawings/svg.mjs";
import { html } from "../../../html.mjs";
import { alert } from "./alert.mjs";
import { routes } from "./routes.mjs";
import { subEngines } from "./sub-engines.mjs";

export const engineScenes = (page) => html`${lightSource()}
${routes(page)}
${subEngines(page)}
${alert(page)}`;
