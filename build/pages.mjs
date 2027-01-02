import access from "../content/access.mjs";
import en from "../content/en.mjs";
import { OWNER, SITE } from "../content/links.mjs";
import { projects } from "../content/projects/index.mjs";
import pt from "../content/pt.mjs";
import { REPOSITORIES } from "../content/repositories.mjs";
import resume from "../content/resume.mjs";
import { toText } from "./html.mjs";
import { createStamp } from "./stamp.mjs";
import { homeData, projectData } from "./structured-data.mjs";
import { accessPage } from "./views/access.mjs";
import { copyPage } from "./views/copy.mjs";
import { document } from "./views/document.mjs";
import { home } from "./views/home/index.mjs";
import { projectPage } from "./views/project/index.mjs";
import { readerPage } from "./views/reader.mjs";
import { resumePage } from "./views/resume.mjs";

const LANGUAGES = { pt, en };

const shareOf = (name, alt) => ({ image: `/assets/img/share/${name}.jpg`, alt });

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
    styles: ["drawings", "explore", "home", "steps", "book", "people", "evolution"],
    share: shareOf(`home-${language}`, `${OWNER}: ${t.hero.title}`),
    type: "profile",
    structuredData: homeData(t),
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
    title: `${project.search.title} · ${OWNER}`,
    description: project.search.description,
    styles: project.scenes ? ["drawings", "project", "engine"] : ["project"],
    share: shareOf(`${project.slug}-${language}`, `${project.name}: ${project.tag}`),
    type: "article",
  };
  return { path: page.path, html: toText(document({ ...page, structuredData: projectData(page), main: projectPage(page) })) };
}

const repositoriesIn = (language) => Object.entries(REPOSITORIES).map(([item, texts]) => ({ item, ...texts[language] }));

function formPageOf(language, context, { name, script, view }) {
  const texts = access[language][name];
  const page = {
    ...context,
    paths: { pt: access.pt[name].path, en: access.en[name].path },
    path: texts.path,
    title: texts.meta.title,
    description: texts.meta.description,
    robots: "noindex",
    styles: ["steps", "access"],
    script,
    share: shareOf(`home-${language}`, texts.heading),
    type: "website",
  };
  return { path: page.path, html: toText(document({ ...page, main: view({ ...page, texts, repositories: repositoriesIn(language) }) })) };
}

function readerPageOf(language, { t, stamped }) {
  const { reader: texts } = access[language];
  const names = Object.fromEntries(repositoriesIn(language).map(({ item, name }) => [item, name]));
  return { path: texts.path, html: toText(readerPage({ t, texts, names, stamped })) };
}

function contextOf(language, stamped) {
  const other = language === "pt" ? en : pt;
  return { t: LANGUAGES[language], other, projects: projects.map((project) => localize(project, language)), stamped };
}

function pagesIn(language, context) {
  return [homePage(language, context), ...context.projects.map((project) => projectPageOf(project, language, context))];
}

const unlistedIn = (language, context) => [formPageOf(language, context, { name: "request", script: "access", view: accessPage }), formPageOf(language, context, { name: "copy", script: "copy", view: copyPage }), readerPageOf(language, context)];

const alternateLink = (language, path) => `    <xhtml:link rel="alternate" hreflang="${language}" href="${SITE}${path}"/>`;

function sitemap(portuguese, english) {
  const entries = portuguese.flatMap((page, index) => {
    const links = [alternateLink("pt-BR", page.path), alternateLink("en", english[index].path), alternateLink("x-default", page.path)].join("\n");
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
  const contexts = { pt: contextOf("pt", stamped), en: contextOf("en", stamped) };
  const portuguese = pagesIn("pt", contexts.pt);
  const english = pagesIn("en", contexts.en);
  const curriculum = { path: resume.path, html: toText(resumePage({ resume, stamped })) };
  const documents = [...portuguese, ...english, ...unlistedIn("pt", contexts.pt), ...unlistedIn("en", contexts.en), curriculum].map(({ path, html }) => ({ file: fileOf(path), text: html }));
  return [...documents, { file: "sitemap.xml", text: sitemap(portuguese, english) }];
}
