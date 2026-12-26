import { html } from "../html.mjs";
import { luminous, svg } from "./svg.mjs";

const pulse = html`${luminous("gold", html`<path class="ray" d="M14 64H104l18-34 30 82 26-116 26 92 16-24H350"/>`)}`;

const senses = html`${luminous("blue", html`<g class="line--strong"><rect x="20" y="22" width="88" height="68" rx="14"/><path d="M40 46H88M40 66H72"/><path d="M260 44H274L296 24V88L274 68H260Z"/><path d="M312 42q10 14 0 28M328 30q20 26 0 52"/></g>`)}
${luminous("gold", html`<path class="line--strong" d="M138 56C160 20 204 20 226 56C204 92 160 92 138 56Z"/><circle class="dot" cx="182" cy="56" r="13"/>`)}`;

const controls = html`<circle class="contrast-ring" cx="64" cy="56" r="40"/>
<path class="spot" d="M64 16a40 40 0 010 80z"/>
<rect class="key" x="140" y="24" width="84" height="64" rx="14"/>
${luminous("gold", html`<rect class="line--strong" x="130" y="14" width="104" height="84" rx="21"/>`)}
<text x="182" y="64" text-anchor="middle" font-size="22">Tab</text>
<text x="258" y="84" font-size="28">A</text>
<text x="282" y="84" font-size="42">A</text>
<text x="316" y="84" font-size="58">A</text>`;

const DRAWINGS = { pulse, senses, controls };

export const accessibilityDrawing = (name) => svg({ box: "0 -10 364 132", body: DRAWINGS[name] });
