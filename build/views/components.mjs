import { classes, html, raw } from "../html.mjs";

const COVER = { small: 640, large: 1280, ratio: 0.625 };

export const arrowOut = raw('<svg class="glyph" viewBox="0 0 15 15" aria-hidden="true"><path d="M3 12 12 3M5 3h7v7"/></svg>');
export const chevron = raw('<svg class="glyph chevron" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 4l5 5 5-5"/></svg>');
const lockGlyph = raw('<svg class="glyph" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>');

export const way = (place, shape = "curve", spot = "") => html`<i class="way way--${place}"${spot && html` style="${spot}"`} data-way="${shape}" aria-hidden="true"></i>`;
export const node = (size = "", shape = "curve") => html`<i class="${classes("node", size && `node--${size}`)}" ${shape && html`data-way="${shape}"`} aria-hidden="true"></i>`;
export const core = () => html`<i class="core" data-core data-way="curve" aria-hidden="true"></i>`;

export const withPlus = (summary) => summary.replace(/ \+$/, "\u00a0+");

export const cta = (href, label) => html`<a class="button button--primary" href="${href}">${label}</a>`;
export const outline = (href, label) => html`<a class="button" href="${href}">${label} ${arrowOut}</a>`;
export const quiet = (href, label) => html`<a class="quiet" href="${href}">${label}</a>`;
export const more = (href, label) => html`<a class="more" href="${href}">${label} <span aria-hidden="true">→</span></a>`;
export const moreOut = (href, label) => html`<a class="more" href="${href}">${label} ${arrowOut}</a>`;
export const curatedBadge = (t) => html`<span class="curated">${lockGlyph} ${t.ui.curated}</span>`;
export const curatedAccess = ({ name, repository }, t) => html`${curatedBadge(t)} <a class="more" href="${t.accessPath}#${repository}">${t.ui.askAccess} <span class="visually-hidden">${name}</span> <span aria-hidden="true">→</span></a>`;
export const projectAccess = (project, t) => project.repository && html`<div class="actions">${curatedAccess(project, t)}</div>`;

export const logo = (name, size) => html`<span class="${classes("logo", size && `logo--${size}`)}"><img src="/assets/img/logos/${name}.svg" alt="" width="36" height="36" loading="lazy" decoding="async"></span>`;

export const sectionHead = ({ id, title, lede }) => html`<header class="section-head">
  <h2 id="${id}-titulo">${title}</h2>
  ${lede && html`<p class="lede">${lede}</p>`}
</header>`;

export const section = ({ content, alternate, name, body }) => html`<section class="section ${name}" id="${content.id}" data-alt="${alternate.id}" aria-labelledby="${content.id}-titulo">
  <div class="wrap">
    ${body}
  </div>
</section>`;

export const figureCard = ({ drawing, title, summary }) => html`<li class="card figure-card">
  <div class="figure">${drawing}</div>
  <h3>${title}</h3>
  <p>${summary}</p>
</li>`;

export function cover({ slug, alt, eager = false, sizes }) {
  const source = (width) => `/assets/img/projects/${slug}-${width}.webp`;
  const loading = eager ? html`fetchpriority="high"` : html`loading="lazy"`;
  return html`<img src="${source(COVER.small)}" srcset="${source(COVER.small)} ${COVER.small}w, ${source(COVER.large)} ${COVER.large}w" sizes="${sizes}" alt="${alt}" width="${COVER.large}" height="${COVER.large * COVER.ratio}" ${loading} decoding="async">`;
}

export const projectAction = (project, t, button = outline) => (project.site ? button(project.site, project.siteLabel ?? t.ui.visitSite) : html`<span class="soon">${t.ui.soon}</span>`);

export const facts = (items) => html`<dl class="facts">
  ${items.map(({ value, label }) => html`<div><dt>${label}</dt> <dd>${value}</dd></div>`)}
</dl>`;

export const legend = (items) => html`<ul class="legend">
  ${items.map(({ tone, label }) => html`<li class="legend-item legend-item--${tone}">${label}</li>`)}
</ul>`;

export const marks = (labels, positions) => html`<ul class="marks" aria-hidden="true">
  ${labels.map((label, index) => html`<li style="--x: ${positions[index]}%">${label}</li>`)}
</ul>`;

export const bullets = (items) => html`<ul class="bullets">
  ${items.map((item) => html`<li>${item}</li>`)}
</ul>`;

export const chips = (items, label) => html`<ul class="chips" ${label && html`aria-label="${label}"`}>
  ${items.map((item) => html`<li>${item}</li>`)}
</ul>`;
