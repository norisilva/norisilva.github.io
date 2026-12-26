import { html } from "../html.mjs";
import { luminous, svg } from "./svg.mjs";

export const cloudDrawing = () =>
  svg({
    box: "14 0 84 80",
    name: "drawing--small",
    body: html`${luminous("gold", html`<path d="M34 30a16 16 0 0 1 30-9 13 13 0 0 1 19 11 10 10 0 0 1-3 19H33a11 11 0 0 1 1-21Z"/>`)}
${luminous("blue", html`<path d="M26 72H86M56 51V72"/>`)}
${[26, 56, 86].map((x) => html`<circle class="spot spot--cool" cx="${x}" cy="72" r="4"/>`)}`,
  });

export const siteBuilderDrawing = () =>
  svg({
    box: "0 0 112 76",
    name: "drawing--small",
    body: html`${luminous("blue", html`<rect x="6" y="6" width="80" height="60" rx="7"/><path d="M6 20H86M16 34H40M16 46H34"/>`)}
${luminous("gold", html`<rect x="58" y="34" width="42" height="28" rx="5"/>`)}
<circle class="spot spot--cool" cx="15" cy="13" r="2"/>
<circle class="spot spot--cool" cx="23" cy="13" r="2"/>
<path class="spot" d="M92 52l5 18 4-7 8-2Z"/>`,
  });

export const cmsDrawing = () =>
  svg({
    box: "0 0 112 76",
    name: "drawing--small",
    body: html`${luminous("blue", html`<path d="M34 14V8H104V54H96M24 24V18H94V64H86"/>`)}
${luminous("gold", html`<rect x="8" y="28" width="72" height="44" rx="6"/><path d="M8 40H80M18 50H44M18 60H36"/><rect class="line--pale" x="54" y="48" width="17" height="15" rx="3"/>`)}`,
  });
