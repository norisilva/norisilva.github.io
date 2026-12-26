import { classes, html } from "../../html.mjs";
import { node, section, sectionHead, way } from "../components.mjs";

const AXIS = [2003, 2008, 2013, 2018, 2023];

const entry = ({ name, role, from, to, url }, index, entries, t) => {
  const isCurrent = index === entries.length - 1;
  const title = url ? html`<a href="${url}">${name}</a>` : name;
  return html`<li class="${classes("comet", isCurrent && "comet--current")}" style="--from: ${from}; --to: ${to}">
  <i class="comet-trail" aria-hidden="true"></i>
  ${isCurrent && node()}
  <p><strong>${title}</strong> <span>${role}, ${from} ${t.ui.to} ${to}</span></p>
</li>`;
};

export const community = ({ t, other }) =>
  section({
    content: t.community,
    alternate: other.community,
    name: "community",
    body: html`${way("community-turn")}
${sectionHead(t.community)}
<ol>
  ${t.community.entries.map((item, index, entries) => entry(item, index, entries, t))}
</ol>
<div class="years" aria-hidden="true">
  ${AXIS.map((year) => html`<span style="--from: ${year}">${year}</span>`)}
</div>`,
  });
