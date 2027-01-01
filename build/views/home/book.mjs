import { EXTERNAL } from "../../../content/links.mjs";
import { html } from "../../html.mjs";
import { facts, moreOut, outline, section, sectionHead, way } from "../components.mjs";

const COVER = { small: 420, large: 800, ratio: 1.5 };
const COVER_SIZES = "(min-width: 70rem) 416px, 232px";

const source = (width) => `/assets/img/book/building-blocks-${width}.webp`;

const cover = ({ cover: description }) => html`<a class="book-cover" href="${EXTERNAL.book}"><img src="${source(COVER.small)}" srcset="${source(COVER.small)} ${COVER.small}w, ${source(COVER.large)} ${COVER.large}w" sizes="${COVER_SIZES}" alt="${description}" width="${COVER.large}" height="${COVER.large * COVER.ratio}" loading="lazy" decoding="async"></a>`;

export const book = ({ t, other }) =>
  section({
    content: t.book,
    alternate: other.book,
    name: "book",
    body: html`${sectionHead(t.book)}
<div class="book-stage">
  ${way("book-drop", "drop")}
  ${way("book-turn", "corner")}
  ${way("book-in", "joint")}
  ${way("book-out", "start")}
  ${way("book-side", "corner")}
  ${way("book-under", "corner")}
  ${way("book-home", "corner")}
  ${cover(t.book)}
</div>
<div class="book-copy">
  <p class="book-name" lang="pt-BR">${t.book.name}</p>
  <p class="book-about">${t.book.about}</p>
  ${facts(t.book.facts)}
  <div class="actions">
    ${outline(EXTERNAL.book, t.book.see)}
    ${moreOut(EXTERNAL.bookCode, t.book.seeCode)}
  </div>
</div>`,
  });
