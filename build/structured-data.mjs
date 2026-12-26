import { EXTERNAL, OWNER, SITE } from "../content/links.mjs";
import talk from "../content/talk.mjs";

const WEBSITE = { "@id": `${SITE}/#site` };
const AUTHOR = { "@type": "Person", "@id": `${SITE}/#nori`, name: OWNER, url: `${SITE}/` };

const website = { "@type": "WebSite", ...WEBSITE, name: OWNER, url: `${SITE}/` };

const person = ({ meta }) => ({
  ...AUTHOR,
  description: meta.description,
  image: `${SITE}${talk.cover}`,
  jobTitle: meta.jobTitle,
  address: { "@type": "PostalAddress", addressLocality: "Uberlândia", addressRegion: "MG", addressCountry: "BR" },
  knowsAbout: meta.knowsAbout,
  sameAs: [EXTERNAL.linkedin, EXTERNAL.github, EXTERNAL.medium, EXTERNAL.youtube, EXTERNAL.hackerrank],
});

const profile = (t) => ({
  "@type": "ProfilePage",
  url: `${SITE}${t.root}`,
  name: t.meta.title,
  inLanguage: t.lang,
  isPartOf: WEBSITE,
  mainEntity: person(t),
});

const video = ({ people }) => ({
  "@type": "VideoObject",
  name: people.talk.title,
  description: people.talk.about,
  thumbnailUrl: `${SITE}${talk.cover}`,
  contentUrl: `${SITE}${talk.video.dark}`,
  uploadDate: talk.published,
  duration: `PT${talk.seconds}S`,
  inLanguage: talk.language,
  creator: AUTHOR,
});

const breadcrumb = (steps) => ({
  "@type": "BreadcrumbList",
  itemListElement: steps.map(({ name, path }, index) => ({ "@type": "ListItem", position: index + 1, name, item: `${SITE}${path}` })),
});

const work = ({ t, project, path, share }) => ({
  "@type": "CreativeWork",
  name: project.name,
  description: project.search.description,
  url: `${SITE}${path}`,
  image: `${SITE}${share.image}`,
  inLanguage: t.lang,
  isPartOf: WEBSITE,
  author: AUTHOR,
  ...(project.site && { sameAs: project.site }),
});

export const homeData = (t) => [website, profile(t), video(t)];

export const projectData = (page) => [breadcrumb([{ name: OWNER, path: page.t.root }, { name: page.project.name, path: page.path }]), work(page)];
