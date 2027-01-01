import { html } from "../../html.mjs";
import { core, cover, cta, facts, node, projectAccess, projectAction, quiet, way } from "../components.mjs";
import { engineScenes } from "./engine/index.mjs";
import { history } from "./history.mjs";
import { inside } from "./inside.mjs";
import { parts } from "./parts.mjs";

const HERO_SIZES = "(min-width: 70rem) 600px, calc(100vw - 4rem)";
const CARD_SIZES = "(min-width: 70rem) 400px, calc(100vw - 4rem)";
const OTHERS_SHOWN = 3;

const opening = ({ t, project }) => html`<section class="hero project-hero" aria-labelledby="projeto-titulo">
  <canvas class="burst" data-burst="project" aria-hidden="true"></canvas>
  <div class="wrap">
    <div class="hero-copy">
      <a class="back" href="${t.root}#${t.projects.id}"><span aria-hidden="true">←</span> ${t.project.back}</a>
      <h1 id="projeto-titulo">${project.name}</h1>
      <p class="project-tag">${project.tag}</p>
      <p class="thesis">${project.lead}</p>
      <div class="actions">
        ${projectAction(project, t, cta)}
        ${project.history.length > 0 && quiet(`#${t.project.history.id}`, t.project.seeHistory)}
        ${quiet(`#${t.project.inside.id}`, t.project.seeInside)}
      </div>
      ${projectAccess(project, t)}
    </div>
    <figure class="screen project-screen">${cover({ slug: project.slug, alt: project.cover, eager: true, sizes: HERO_SIZES })}</figure>
    ${project.facts.length > 0 && facts(project.facts)}
  </div>
  ${core()}
  ${way("rail")}
</section>`;

const neighbors = (projects, current) => {
  const position = projects.findIndex(({ slug }) => slug === current.slug);
  return [...projects.slice(position + 1), ...projects.slice(0, position)].slice(0, OTHERS_SHOWN);
};

const otherCard = (project, t) => html`<li class="other">
  ${node("small", null)}
  <figure class="screen">${cover({ slug: project.slug, alt: "", sizes: CARD_SIZES })}</figure>
  <h3><a href="${t.projectsRoot}${project.slug}/">${project.name}</a></h3>
  <p>${project.tag}</p>
</li>`;

const others = ({ t, project, projects }) => html`<section class="section others" aria-labelledby="outros-titulo">
  <div class="wrap">
    <h2 class="subhead" id="outros-titulo">${t.project.others}</h2>
    <div class="others-line">
      ${way("others-turn", "corner")}
      ${way("others-end", "corner")}
      ${way("others-drop")}
    </div>
    <ul class="others-list">
      ${neighbors(projects, project).map((item) => otherCard(item, t))}
    </ul>
  </div>
</section>`;

export const projectPage = (page) => html`${opening(page)}
${page.project.parts && parts(page)}
${page.project.scenes && engineScenes(page)}
${page.project.history.length > 0 && history(page)}
${inside(page)}
${others(page)}`;
