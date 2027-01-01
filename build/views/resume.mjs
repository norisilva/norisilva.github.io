import { EXTERNAL, OWNER, SITE } from "../../content/links.mjs";
import { brandMark } from "../drawings/brand.mjs";
import { bundles, careerPath } from "../drawings/resume.mjs";
import { html } from "../html.mjs";
import { withPlus } from "./components.mjs";
import { fontPreload, icons, preview, stylesheets } from "./head.mjs";

const written = (url) => url.replace(/^(?:https:\/\/(?:www\.)?|mailto:)/, "").replace(/\/$/, "");

const address = (url) => html`<a href="${url}">${written(url)}</a>`;

const contact = (url) => html`<li>${address(url)}</li>`;

const topic = ({ title, items }, drawing = "") => html`<section>
  ${drawing}
  <h2>${title}</h2>
  <ul class="topic">
    ${items.map(({ name, summary, url }) => html`<li><strong>${name}:</strong> ${withPlus(summary)}${url && html` ${address(url)}`}</li>`)}
  </ul>
</section>`;

const role = ({ company, period, role: position, summary }) => html`<li>
  <h3>${company} <span class="period">${period}</span></h3>
  <p class="position">${position}</p>
  <p>${summary}</p>
</li>`;

const introduction = (resume) => html`<header>
  <div class="name">${brandMark()} <h1>${OWNER}</h1></div>
  <p class="role">${resume.role}</p>
  <p class="intro">${resume.intro}</p>
  <ul class="contact">
    <li class="invitation">${resume.invitation} <a href="${SITE}/">${written(SITE)}</a></li>
    <li class="place">${resume.place}</li>
    <li data-phone hidden></li>
    ${[EXTERNAL.email, EXTERNAL.linkedin, EXTERNAL.github].map(contact)}
  </ul>
</header>`;

const tools = ({ print }) => html`<div class="tools" data-tools hidden>
  <button class="tool" type="button" data-print="plain">${print.plain}</button>
  <button class="tool tool--main" type="button" data-print="visual">${print.visual}</button>
</div>`;

export const resumePage = ({ resume, stamped }) => html`<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${OWNER} · Currículo</title>
<meta name="description" content="${resume.description}">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#05070d">
${icons}
${fontPreload}
${stylesheets(["tokens", "resume"], stamped)}
${stamped.importMap.markup}
<script type="module" src="${stamped("/assets/js/resume.js")}"></script>
${preview({ type: "profile", title: `${OWNER} · ${resume.role}`, description: resume.description, url: `${SITE}${resume.path}`, share: { image: "/assets/img/share/home-pt.jpg", alt: OWNER } })}
</head>
<body>
${tools(resume)}
<main class="sheet">
  ${introduction(resume)}
  <ul class="facts">
    ${resume.facts.map(({ value, label }) => html`<li><strong>${value}</strong> <span>${label}</span></li>`)}
  </ul>
  <div class="columns">
    <div>
      <section class="career">
        ${careerPath()}
        <h2>${resume.career.title}</h2>
        <ol class="roles">
          ${resume.career.roles.map(role)}
        </ol>
      </section>
      ${resume.journey.map((content) => topic(content))}
    </div>
    <div>
      ${resume.strengths.map((content, index, all) => topic(content, bundles(index, all.length)))}
    </div>
  </div>
</main>
</body>
</html>
`;
