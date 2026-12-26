import en from "../content/en.mjs";
import { SITE } from "../content/links.mjs";
import { projects } from "../content/projects/index.mjs";
import pt from "../content/pt.mjs";
import { toText } from "./html.mjs";
import { createStamp } from "./stamp.mjs";
import { document, person } from "./views/document.mjs";
import { home } from "./views/home/index.mjs";
import { projectPage } from "./views/project/index.mjs";

const LANGUAGES = { pt, en };

const fileOf = (path) => `${path.slice(1)}index.html`;

function localize(project, language) {
  const { pt: _pt, en: _en, history, ...shared } = project;
  return { ...shared, ...project[language], history: history.map(({ date, planned, ...texts }) => ({ date, planned, ...texts[language] })) };
}

function homePage(language, context) {
  const { t } = context;
  const page = {
    ...context,
    paths: { pt: pt.root, en: en.root },
    path: t.root,
    title: t.meta.title,
    description: t.meta.description,
    styles: ["drawings", "home"],
    share: `home-${language}`,
    type: "profile",
    structuredData: person(t),
  };
  return { path: t.root, html: toText(document({ ...page, main: home(page) })) };
}

function projectPageOf(project, language, context) {
  const { t } = context;
  const pathIn = (content) => `${content.projectsRoot}${project.slug}/`;
  const page = {
    ...context,
    project,
    paths: { pt: pathIn(pt), en: pathIn(en) },
    path: pathIn(t),
    title: `${project.name} · Nori Silva`,
    description: project.lead,
    styles: project.scenes ? ["drawings", "project", "engine"] : ["project"],
    share: `${project.slug}-${language}`,
    type: "article",
    structuredData: { "@type": "CreativeWork", name: project.name, description: project.lead, url: `${SITE}${pathIn(t)}`, author: person(t) },
  };
  return { path: page.path, html: toText(document({ ...page, main: projectPage(page) })) };
}

function pagesIn(language, stamped) {
  const t = LANGUAGES[language];
  const other = language === "pt" ? en : pt;
  const localized = projects.map((project) => localize(project, language));
  const context = { t, other, projects: localized, stamped };
  return [homePage(language, context), ...localized.map((project) => projectPageOf(project, language, context))];
}

const alternateLink = (language, path) => `    <xhtml:link rel="alternate" hreflang="${language}" href="${SITE}${path}"/>`;

function sitemap(portuguese, english) {
  const entries = portuguese.flatMap((page, index) => {
    const links = [alternateLink("pt-BR", page.path), alternateLink("en", english[index].path)].join("\n");
    return [page, english[index]].map(({ path }) => `  <url>\n    <loc>${SITE}${path}</loc>\n${links}\n  </url>`);
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`;
}

export function renderSite(root) {
  const stamped = createStamp(root);
  const portuguese = pagesIn("pt", stamped);
  const english = pagesIn("en", stamped);
  const documents = [...portuguese, ...english].map(({ path, html }) => ({ file: fileOf(path), text: html }));
  return [...documents, { file: "sitemap.xml", text: sitemap(portuguese, english) }];
}
