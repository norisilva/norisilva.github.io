import { html } from "../../html.mjs";
import { accessibility } from "./accessibility.mjs";
import { agents } from "./agents.mjs";
import { book } from "./book.mjs";
import { career } from "./career.mjs";
import { community } from "./community.mjs";
import { content } from "./content.mjs";
import { hero } from "./hero.mjs";
import { insight } from "./insight.mjs";
import { method } from "./method.mjs";
import { pace } from "./pace.mjs";
import { partnership } from "./partnership.mjs";
import { people } from "./people.mjs";
import { projects } from "./projects.mjs";

const SECTIONS = [hero, career, book, people, pace, method, insight, agents, community, accessibility, projects, content, partnership];

export const home = (page) => html`${SECTIONS.map((section) => section(page))}`;
