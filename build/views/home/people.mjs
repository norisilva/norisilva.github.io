import { clock } from "../../../assets/js/clock.js";
import { GIANTS } from "../../../content/giants.mjs";
import film from "../../../content/talk.mjs";
import { personDrawing, reachDrawing } from "../../drawings/people.mjs";
import { rootsDrawing } from "../../drawings/roots.mjs";
import { lightSource } from "../../drawings/svg.mjs";
import { html, raw } from "../../html.mjs";
import { figureCard, section, sectionHead, way } from "../components.mjs";

const CLEAR_POSTER = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const playIcon = raw('<svg class="play-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>');
const pauseIcon = raw('<svg class="pause-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>');

const value = ({ title, summary }) => html`<li class="value">
  <h3>${title}</h3>
  <p>${summary}</p>
</li>`;

const linkedSummary = ({ summary, link }, target) => html`${summary} <a class="inline-link" href="#${target}">${link.label}</a> ${link.rest}`;

const fact = (item, target) => figureCard({ title: item.title, drawing: personDrawing(item.drawing), summary: item.link ? linkedSummary(item, target) : item.summary });

const giant = ({ name, field }, turn) => html`<span class="giant giant--${field}" style="--turn: ${turn}">${name}</span>`;

const giants = () => html`<div class="giants" aria-hidden="true">
  ${GIANTS.map((names) => html`<p>${names.map(giant)}</p>`)}
</div>`;

const rootsStep = ({ title, summary, ...picture }) => html`<li>
  ${rootsDrawing(picture)}
  <h4>${title}</h4>
  <p>${summary}</p>
</li>`;

const roots = ({ title, steps }) => html`<div class="roots">
  ${giants()}
  ${way("roots-in")}
  <h3 class="subhead">${title}</h3>
  <ol class="rail rail--narrow roots-path" aria-label="${title}" data-rail>
    ${steps.map(rootsStep)}
  </ol>
  ${way("roots-out")}
</div>`;

const talk = (content, language) => html`<figure class="talk" data-talk="idle">
  ${way("talk-in")}
  ${way("talk-out", "start")}
  <video class="talk-scene" aria-label="${content.label}" poster="${CLEAR_POSTER}" width="${film.width}" height="${film.height}" preload="none" controls playsinline data-action="toggle-talk">
    <source src="${film.video.dark}" data-dark="${film.video.dark}" data-light="${film.video.light}" type="video/mp4">
    <track kind="captions" src="/assets/video/${content.captions.file}" srclang="${language}" label="${content.captions.label}" default>
  </video>
  <figcaption class="talk-bar">
    <p class="talk-phrase" data-phrase></p>
    <button class="play needs-js" type="button" data-action="toggle-talk" aria-label="${content.play}" data-play="${content.play}" data-pause="${content.pause}" data-failed="${content.failed}">
      ${playIcon}
      ${pauseIcon}
    </button>
    <p class="talk-title"><strong>${content.title}</strong> <span>${content.detail}</span></p>
    <div class="talk-progress">
      <input class="talk-line" type="range" min="0" max="${film.seconds}" step="1" value="0" aria-label="${content.position}" aria-valuetext="${clock(0)}" data-line>
      <span aria-hidden="true"><span data-time>${clock(0)}</span> / ${clock(film.seconds)}</span>
    </div>
  </figcaption>
</figure>`;

export const people = ({ t, other }) =>
  section({
    content: t.people,
    alternate: other.people,
    name: "people",
    body: html`${lightSource()}
<div class="lesson">
  ${sectionHead(t.people)}
  ${talk(t.people.talk, t.lang)}
  <div class="values">
    ${reachDrawing()}
    <ul>
      ${t.people.values.map(value)}
    </ul>
  </div>
</div>
${roots(t.people.roots)}
<h3 class="subhead">${t.people.person.title}</h3>
<div class="trio-area">
  <ul class="rail rail--narrow trio" aria-label="${t.people.person.title}" data-rail>
    ${t.people.person.facts.map((item) => fact(item, t.accessibility.id))}
  </ul>
  ${way("person-in")}
  ${way("person-out", "start")}
</div>`,
  });
