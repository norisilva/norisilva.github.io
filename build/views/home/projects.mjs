import { html } from "../../html.mjs";
import { arrowOut, cover, more, projectAccess, projectAction, section, sectionHead, sourceLink, way } from "../components.mjs";

const SCREEN_SIZES = "(min-width: 70rem) 370px, (min-width: 46rem) 30vw, 72vw";

const showcase = (project, t) => html`<li class="showcase">
  <figure class="screen">${cover({ slug: project.slug, alt: project.cover, sizes: SCREEN_SIZES })}</figure>
  <div class="showcase-copy">
    <h3>${project.name}</h3>
    <p class="showcase-tag">${project.tag}</p>
    <p>${project.brief}</p>
    <div class="actions">
      ${projectAction(project, t)}
      ${more(`${t.projectsRoot}${project.slug}/`, t.ui.seeProject)}
    </div>
    ${projectAccess(project, t)}
  </div>
</li>`;

const studyCard = (item, t) => html`<li class="card card--link">
  <h4>${item.name}</h4>
  <p>${item.summary}</p>
  ${item.url && html`<a class="more more--site" href="${item.url}" aria-label="${t.ui.visitSite}: ${item.name}">${t.ui.visitSite} ${arrowOut}</a>`}
  ${sourceLink(item, t)}
</li>`;

export const projects = ({ t, other, projects: all }) =>
  section({
    content: t.projects,
    alternate: other.projects,
    name: "projects",
    body: html`${way("projects-drop", "drop")}
${way("projects-turn", "corner")}
${sectionHead(t.projects)}
<ul class="rail rail--narrow showcases" aria-label="${t.projects.title}" data-rail>
  ${all.filter((project) => project.area === "products").map((project) => showcase(project, t))}
</ul>
<h3 class="subhead">${t.projects.openSource.title}</h3>
<ul class="rail rail--narrow quartet" aria-label="${t.projects.openSource.title}" data-rail>
  ${t.projects.openSource.items.map((item) => studyCard(item, t))}
</ul>`,
  });
