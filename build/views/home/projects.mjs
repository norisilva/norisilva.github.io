import { EXTERNAL } from "../../../content/links.mjs";
import { html } from "../../html.mjs";
import { arrowOut, closedSource, cover, more, moreOut, node, projectAction, section, sectionHead } from "../components.mjs";

const SCREEN_SIZES = "(min-width: 70rem) 600px, calc(100vw - 4rem)";

const row = (project, index, t) => {
  const side = index % 2 === 0 ? "left" : "right";
  return html`<article class="showcase showcase--${side}">
  <figure class="screen">${cover({ slug: project.slug, alt: project.cover, sizes: SCREEN_SIZES })}</figure>
  ${node()}
  <div class="showcase-copy">
    <h3>${project.name}</h3>
    <p class="showcase-tag">${project.tag}</p>
    <p>${project.brief}</p>
    <div class="actions">
      ${projectAction(project, t)}
      ${more(`${t.projectsRoot}${project.slug}/`, t.ui.seeProject)}
    </div>
  </div>
</article>`;
};

const openSourceCard = (item, t) => {
  if (item.closed) {
    return html`<li class="card card--link">
  <h4>${item.name}</h4>
  <p>${item.summary}</p>
  ${closedSource(item.closed, t)}
</li>`;
  }
  const label = item.url.startsWith(EXTERNAL.github) ? t.ui.seeOnGithub : t.ui.visitSite;
  return html`<li class="card card--link">
  <h4>${item.name}</h4>
  <p>${item.summary}</p>
  <a class="more" href="${item.url}" aria-label="${label}: ${item.name}">${label} ${arrowOut}</a>
</li>`;
};

export const projects = ({ t, other, projects: all }) =>
  section({
    content: t.projects,
    alternate: other.projects,
    name: "projects",
    body: html`${sectionHead(t.projects)}
<div class="showcases">
  ${all.filter((project) => project.area === "products").map((project, index) => row(project, index, t))}
</div>
<h3 class="subhead">${t.projects.openSource.title}</h3>
<ul class="quartet">
  ${t.projects.openSource.items.map((item) => openSourceCard(item, t))}
</ul>
${moreOut(EXTERNAL.repositories, t.projects.openSource.all)}`,
  });
