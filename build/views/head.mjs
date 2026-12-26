import { OWNER, SITE } from "../../content/links.mjs";
import { html } from "../html.mjs";

export const icons = html`<link rel="icon" href="/assets/favicon.png" type="image/png" sizes="192x192">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">`;

export const fontPreload = html`<link rel="preload" href="/assets/fonts/onest-latin-wght.woff2" as="font" type="font/woff2" crossorigin>`;

export const stylesheets = (names, stamped) => names.map((name) => html`<link rel="stylesheet" href="${stamped(`/assets/css/${name}.css`)}">`);

export const preview = ({ type, title, description, url, share }) => html`<meta property="og:type" content="${type}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${share.image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${share.alt}">
<meta property="og:site_name" content="${OWNER}">
<meta name="twitter:card" content="summary_large_image">`;
