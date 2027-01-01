import { html } from "../html.mjs";
import { glowLine, orb, svg } from "./svg.mjs";

const TONE = "cool";
const LINE = { project: 1.6, team: 1.7, decision: 2, extension: 1.5 };

const cool = (id, path, width, trait) => glowLine({ id, path, width, trait, tone: TONE });
const light = (x, y, radius) => orb({ x, y, radius, tone: TONE });
const caption = (x, y, text, name = "caption") => html`<text class="${name}" x="${x}" y="${y}">${text}</text>`;

const sheet = (x, y) => html`<rect class="tile" x="${x - 32}" y="${y - 26}" width="64" height="52" rx="10"/>
<path class="ink-line" d="M${x - 17} ${y - 10}h20M${x - 17} ${y}h34M${x - 17} ${y + 10}h26"/>`;

const phone = (x, y) => html`<rect class="tile" x="${x - 47}" y="${y - 88}" width="94" height="176" rx="17"/>
<path class="phone-text" d="M${x - 10} ${y - 76}h20M${x - 29} ${y - 50}h58M${x - 29} ${y - 35}h44M${x - 29} ${y - 20}h52"/>
<rect class="approve" x="${x - 32}" y="${y + 2}" width="64" height="27" rx="13.5"/>
<path class="approve-mark" d="M${x - 8} ${y + 16}l6 6 11-12"/>
<rect class="refuse" x="${x - 32}" y="${y + 39}" width="64" height="27" rx="13.5"/>`;

const plug = (x, y, text) => html`<path class="tile" d="M${x - 62} ${y}h44v-7a18 9 0 0 1 36 0v7h44a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8h-124a8 8 0 0 1-8-8v-34a8 8 0 0 1 8-8z"/>
${caption(x, y + 32, text)}`;

const tab = (y, text) => html`<rect class="tile" x="0" y="${y - 19}" width="92" height="38" rx="8"/>
${caption(46, y + 6, text)}`;

const decision = (x, y, labels) => html`${phone(x, y)}
${caption(x, y + 118, labels.decision)}
${caption(x, y + 140, labels.anywhere, "caption caption--quiet")}`;

const teamOf = ({ build, review, test }) => [build, review, test];

function wide({ diagram, labels }) {
  const projects = [38, 108, 178, 248];
  const team = [70, 168, 266];
  return svg({
    box: "0 0 1040 372",
    label: diagram,
    name: "norwright-wide",
    body: html`${projects.map((y, index) => cool(`norwright-project-${index}`, `M106 ${y}C200 ${y} 220 168 318 168`, LINE.project))}
${team.map((y, index) => cool(`norwright-team-${index}`, `M366 168C450 168 480 ${y} 596 ${y}M620 ${y}C740 ${y} 770 168 858 168`, LINE.team))}
${cool("norwright-decision", "M905 76C905 -6 845 -14 760 -14H470C390 -14 342 20 342 126", LINE.decision, "dashed")}
${cool("norwright-extensions", "M342 206V272M342 272C342 282 250 268 250 286M342 272C342 282 434 268 434 286", LINE.extension)}
${projects.map((y) => sheet(74, y))}
${light(342, 168, 27)}
${team.map((y) => light(608, y, 13))}
${plug(250, 298, labels.addons)}
${plug(434, 298, labels.adapters)}
${caption(74, 304, labels.projects)}
${teamOf(labels).map((text, index) => caption(608, team[index] + 38, text))}
${decision(905, 168, labels)}`,
  });
}

function narrow({ diagram, labels }) {
  const projects = [36, 112, 188, 264];
  const team = [46, 150, 254];
  return svg({
    box: "0 0 300 742",
    label: diagram,
    name: "norwright-narrow",
    body: html`${projects.map((x, index) => cool(`norwright-small-project-${index}`, `M${x} 102C${x} 160 150 140 150 216`, LINE.project))}
${team.map((x, index) => cool(`norwright-small-team-${index}`, `M150 262C150 330 ${x} 300 ${x} 372M${x} 428C${x} 480 150 450 150 506`, LINE.team))}
${cool("norwright-small-decision", "M198 594H278C296 594 296 594 296 576V258C296 240 296 240 278 240H190", LINE.decision, "dashed")}
${cool("norwright-small-extensions", "M92 214C112 214 112 232 124 234M92 266C112 266 112 248 124 246", LINE.extension)}
${tab(214, labels.addons)}
${tab(266, labels.adapters)}
${projects.map((x) => sheet(x, 76))}
${light(150, 240, 25)}
${team.map((x) => light(x, 384, 12))}
${caption(150, 34, labels.projects)}
${teamOf(labels).map((text, index) => caption(team[index], 420, text))}
${decision(150, 594, labels)}`,
  });
}

export const norwrightDrawing = (content) => html`${wide(content)}
${narrow(content)}`;
