import { html } from "../../html.mjs";
import { curatedAccess, section, sectionHead, withPlus } from "../components.mjs";

const talk = ({ group, name, summary, url, isRequestable }, t) => html`<li>
  ${url
    ? html`<a href="${url}" data-find="${t.palette.groups[group]}">${name}</a>`
    : html`<span class="ledger-head"><strong data-find="${t.palette.groups[group]}">${name}</strong> ${curatedAccess({ name, isRequestable }, t)}</span>`}
  <p>${summary}</p>
</li>`;

const technology = ({ name, summary }) => html`<div><dt>${name}</dt> <dd>${withPlus(summary)}</dd></div>`;

export const content = ({ t, other }) =>
  section({
    content: t.content,
    alternate: other.content,
    name: "content",
    body: html`${sectionHead(t.content)}
<div class="split">
  <div>
    <h3>${t.content.talks.title}</h3>
    <ul class="ledger">
      ${t.content.talks.items.map((item) => talk(item, t))}
    </ul>
  </div>
  <div>
    <h3>${t.content.stack.title}</h3>
    <dl class="ledger">
      ${t.content.stack.items.map(technology)}
    </dl>
  </div>
</div>`,
  });
