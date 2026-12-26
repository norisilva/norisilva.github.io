import { OPTIONS, STORAGE_KEY } from "../../assets/js/prefs.js";
import { GOOGLE_VERIFICATION, SITE } from "../../content/links.mjs";
import { html, raw } from "../html.mjs";
import { beamStrokes } from "../drawings/svg.mjs";
import { ergonomics, footer, header, palette } from "./chrome.mjs";
import { fontPreload, icons, preview, stylesheets } from "./head.mjs";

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

const socialTags = ({ t, other, path, ...page }) => html`${preview({ ...page, url: `${SITE}${path}` })}
<meta property="og:locale" content="${t.locale}">
<meta property="og:locale:alternate" content="${other.locale}">`;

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
${icons}
${EARLY_PREFERENCES}
${fontPreload}
${stylesheets(["tokens", "site", ...styles], stamped)}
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
