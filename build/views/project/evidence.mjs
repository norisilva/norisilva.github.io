import { html } from "../../html.mjs";
import { facts } from "../components.mjs";

const row = ([name, ...cells], group) => html`<tr>
  <th scope="row" data-find="${group}">${name}</th>
  ${cells.map((cell) => html`<td>${cell}</td>`)}
</tr>`;

const circuitTable = ({ caption, columns, rows }, group) => html`<div class="table-scroll" role="group" aria-label="${caption}" tabindex="0">
  <table>
    <caption>${caption}</caption>
    <thead>
      <tr>
        ${columns.map((column) => html`<th scope="col">${column}</th>`)}
      </tr>
    </thead>
    <tbody>
      ${rows.map((cells) => row(cells, group))}
    </tbody>
  </table>
</div>`;

const speedBars = ({ title, topSpeed, items }) => html`<div>
  <h4>${title}</h4>
  <ul class="bars">
    ${items.map(([name, speed]) => html`<li style="--share: ${(speed / topSpeed).toFixed(3)}"><span>${name}</span> <strong>${speed}</strong></li>`)}
  </ul>
</div>`;

export const audit = ({ note, circuits, apexes, braking }, t) => html`<div class="evidence">
  <div>
    ${circuitTable(circuits, t.palette.groups.circuit)}
    <p>${note}</p>
    ${facts(braking)}
  </div>
  ${speedBars(apexes)}
</div>`;

const capture = ({ file, name, alt }) => html`<li>
  <a href="/assets/img/${file}-1920.webp"><img src="/assets/img/${file}-960.webp" alt="${alt}" width="960" height="540" loading="lazy" decoding="async"></a>
  <p>${name}</p>
</li>`;

export const captures = ({ note, items }) => html`<ul class="captures">
  ${items.map(capture)}
</ul>
<p>${note}</p>`;
