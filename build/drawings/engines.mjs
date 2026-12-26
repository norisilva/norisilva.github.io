import { html } from "../html.mjs";
import { luminous, svg } from "./svg.mjs";

export const decisionDrawing = () =>
  svg({
    box: "0 0 190 96",
    name: "drawing--decision",
    body: html`${luminous("blue", html`<path d="M84 36C104 14 118 12 176 12M84 60C104 82 118 84 176 84"/>`)}
${luminous("gold", html`<path d="M2 48H52M96 48H176"/><path class="line--pale" d="M74 26l22 22-22 22-22-22z"/>`)}
<circle class="spot spot--warm" cx="182" cy="48" r="6"/>
<circle class="spot spot--cool" cx="182" cy="12" r="4.5"/>
<circle class="spot spot--cool" cx="182" cy="84" r="4.5"/>
<circle class="spot" cx="74" cy="48" r="5"/>`,
  });

export const riskDrawing = () =>
  svg({
    box: "0 0 112 76",
    name: "drawing--small",
    body: html`<path class="tail" d="M78 65C88 68 98 68 110 68H78Z"/>
${luminous("blue", html`<path d="M2 68C28 68 32 12 48 12S66 60 78 65"/>`)}
${luminous("gold", html`<path d="M78 65C88 68 98 68 110 68"/>`)}
<path class="limit" d="M78 14V72"/>`,
  });

export const predictionDrawing = () =>
  svg({
    box: "0 0 112 76",
    name: "drawing--small",
    body: html`${luminous("blue", html`<path d="M2 62C18 62 26 40 46 40"/>`)}
${luminous("gold", html`<path d="M56 40C74 40 84 24 104 20"/>`)}
<path class="guess" d="M56 38C68 30 78 10 92 4M56 42C74 46 84 50 100 50M55 44C66 54 74 66 88 70"/>
<circle class="spot" cx="51" cy="40" r="5"/>
<circle class="spot spot--warm" cx="106" cy="19" r="4.5"/>`,
  });
