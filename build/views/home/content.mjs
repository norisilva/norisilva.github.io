import { html } from "../../html.mjs";
import { section, sectionHead, sourceLink, way } from "../components.mjs";

const reference = ({ group, name, summary, url, repository }, t) => html`<li class="card reference">
  ${url
    ? html`<a href="${url}" data-find="${t.palette.groups[group]}">${name}</a>`
    : html`<span class="ledger-head"><strong data-find="${t.palette.groups[group]}">${name}</strong> ${sourceLink({ name, repository }, t)}</span>`}
  <p>${summary}</p>
</li>`;

export const content = ({ t, other }) =>
  section({
    content: t.content,
    alternate: other.content,
    name: "content",
    body: html`${way("content-drop", "drop")}
${way("content-turn", "corner")}
${sectionHead(t.content)}
<div class="library">
  <ul class="rail rail--narrow ledger" aria-label="${t.content.title}" data-rail>
    ${t.content.items.map((item) => reference(item, t))}
  </ul>
  ${way("library-out")}
</div>`,
  });
