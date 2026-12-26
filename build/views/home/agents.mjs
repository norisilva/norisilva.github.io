import { EXTERNAL } from "../../../content/links.mjs";
import { forkDrawing } from "../../drawings/scenery.mjs";
import { html } from "../../html.mjs";
import { cover, more, moreOut, node, projectAction, section, sectionHead, way } from "../components.mjs";

const SIDES = ["left", "right"];
const SCREEN_SIZES = "(min-width: 70rem) 520px, calc(100vw - 4rem)";

const line = (project, t, side) => html`<article class="line line--${side}">
  <figure class="screen">${cover({ slug: project.slug, alt: project.cover, sizes: SCREEN_SIZES })}</figure>
  <h3>${project.name}</h3>
  <p>${project.brief}</p>
  <div class="actions">
    ${projectAction(project, t)}
    ${more(`${t.projectsRoot}${project.slug}/`, t.ui.seeProject)}
  </div>
</article>`;

export function agents({ t, other, projects }) {
  const lines = projects.filter((project) => project.area === "agents");
  if (lines.length !== SIDES.length) throw new Error(`A seção de times agênticos mostra ${SIDES.length} projetos, mas há ${lines.length}`);
  const { kyberloop } = t.agents;
  return section({
    content: t.agents,
    alternate: other.agents,
    name: "agents",
    body: html`${sectionHead(t.agents)}
<div class="fusion">
  ${node()}
  ${forkDrawing()}
  ${lines.map((project, index) => line(project, t, SIDES[index]))}
  ${node("large", "start")}
</div>
<article class="card kyberloop">
  <h3>${kyberloop.title}</h3>
  <p>${kyberloop.summary}</p>
  ${moreOut(EXTERNAL.kyberloop, t.ui.seeOnGithub)}
  ${way("card-bottom")}
</article>`,
  });
}
