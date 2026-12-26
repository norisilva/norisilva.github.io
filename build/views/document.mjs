import { OPTIONS, STORAGE_KEY } from "../../assets/js/prefs.js";
import { GOOGLE_VERIFICATION, OWNER, SITE } from "../../content/links.mjs";
import { html, raw } from "../html.mjs";
import { beamStrokes } from "../drawings/svg.mjs";
import { ergonomics, footer, header, palette } from "./chrome.mjs";

const EARLY_PREFERENCES = raw(`<script>
  (function (root) {
    var saved = {};
    root.setAttribute("data-scripted", "on");
    try {
      saved = JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)})) || {};
      ${JSON.stringify(Object.keys(OPTIONS))}.forEach(function (name) {
        if (typeof saved[name] === "string") root.setAttribute("data-" + name, saved[name]);
      });
    } catch (error) {
      saved = {};
    }
    if (!saved.contrast && matchMedia("(prefers-contrast: more)").matches) root.setAttribute("data-contrast", "more");
  })(document.documentElement);
</script>`);

const jsonLd = (data) => raw(`<script type="application/ld+json">\n${JSON.stringify(data, null, 2).replaceAll("<", "\\u003c")}\n</script>`);

const alternates = ({ pt, en }) => html`<link rel="alternate" hreflang="pt-BR" href="${SITE}${pt}">
<link rel="alternate" hreflang="en" href="${SITE}${en}">
<link rel="alternate" hreflang="x-default" href="${SITE}${pt}">`;

function socialTags({ t, other, title, description, path, share, type }) {
  return html`<meta property="og:type" content="${type}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}${share.image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${share.alt}">
<meta property="og:site_name" content="${OWNER}">
<meta property="og:locale" content="${t.locale}">
<meta property="og:locale:alternate" content="${other.locale}">
<meta name="twitter:card" content="summary_large_image">`;
}

const beam = html`<svg class="beam" data-beam aria-hidden="true"><defs><path id="beam-ray" data-ray d=""/></defs>
${beamStrokes("beam-ray")}
</svg>`;

export function document(page) {
  const { t, paths, path, title, description, styles, structuredData, main, stamped } = page;
  return html`<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="robots" content="max-image-preview:large">
<meta name="google-site-verification" content="${GOOGLE_VERIFICATION}">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#05070d">
<link rel="canonical" href="${SITE}${path}">
${alternates(paths)}
<link rel="icon" href="/assets/favicon.png" type="image/png" sizes="192x192">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
${EARLY_PREFERENCES}
<link rel="preload" href="/assets/fonts/onest-latin-wght.woff2" as="font" type="font/woff2" crossorigin>
${["tokens", "site", ...styles].map((name) => html`<link rel="stylesheet" href="${stamped(`/assets/css/${name}.css`)}">`)}
${stamped.importMap}
<script type="module" src="${stamped("/assets/js/main.js")}" onerror="document.documentElement.removeAttribute('data-scripted')"></script>
${socialTags(page)}
${jsonLd({ "@context": "https://schema.org", "@graph": structuredData })}
</head>
<body>
<a class="skip" href="#principal">${t.ui.skip}</a>
${header(page)}
<main id="principal" tabindex="-1">
${beam}
${main}
</main>
${footer(page)}
${ergonomics(page)}
${palette(page)}
<p class="toast" role="status" data-toast-region></p>
</body>
</html>
`;
}
