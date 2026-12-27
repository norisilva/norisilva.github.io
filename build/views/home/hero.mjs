import { EXTERNAL } from "../../../content/links.mjs";
import { html } from "../../html.mjs";
import { core, cta, facts, quiet, way } from "../components.mjs";

export const hero = ({ t, other }) => html`<section class="hero" id="${t.hero.id}" data-alt="${other.hero.id}" aria-labelledby="${t.hero.id}-titulo">
  <canvas class="burst" data-burst="hero" aria-hidden="true"></canvas>
  <canvas class="burst" data-sky="${JSON.stringify(t.hero.sky)}" aria-hidden="true"></canvas>
  ${core()}
  ${way("rail")}
  <div class="wrap">
    <div class="hero-copy">
      <p class="kicker">${t.hero.kicker}</p>
      <h1 id="${t.hero.id}-titulo">${t.hero.title}</h1>
      <p class="thesis">${t.hero.thesis}</p>
      <p class="intro">${t.hero.intro}</p>
      <div class="actions">
        ${cta(`#${t.projects.id}`, t.hero.seeProjects)}
        ${quiet(`#${t.career.id}`, t.hero.seeCareer)}
        ${quiet(EXTERNAL.github, "GitHub")}
      </div>
    </div>
    ${facts(t.hero.facts)}
  </div>
</section>`;
