import { html } from "../../html.mjs";
import { rail, tabs } from "../explore.mjs";
import { section, sectionHead, sourceLink, way, withPlus } from "../components.mjs";

const talk = ({ group, name, summary, url, repository }, t) => html`<li class="card reference">
  ${url
    ? html`<a href="${url}" data-find="${t.palette.groups[group]}">${name}</a>`
    : html`<span class="ledger-head"><strong data-find="${t.palette.groups[group]}">${name}</strong> ${sourceLink({ name, repository }, t)}</span>`}
  <p>${summary}</p>
</li>`;

const technology = ({ name, summary }) => html`<div><dt>${name}</dt> <dd>${withPlus(summary)}</dd></div>`;

const titled = ({ title }) => html`<h3 class="without-script">${title}</h3>`;

export function content({ t, other }) {
  const { talks, stack } = t.content;
  return section({
    content: t.content,
    alternate: other.content,
    name: "content",
    body: html`${sectionHead(t.content)}
<div class="library">
  ${tabs({
    label: t.content.title,
    t,
    items: [
      { id: `${t.content.id}-palestras`, label: talks.title, body: html`${titled(talks)} ${rail({ name: "ledger", label: talks.title, note: talks.note, items: talks.items.map((item) => talk(item, t)), t })}` },
      { id: `${t.content.id}-tecnologias`, label: stack.title, body: html`${titled(stack)} <dl class="ledger stack">${stack.items.map(technology)}</dl>` },
    ],
  })}
  ${way("library-out")}
</div>`,
  });
}
