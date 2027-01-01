import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { projects } from "../content/projects/index.mjs";

export const ROOT = fileURLToPath(new URL("..", import.meta.url));

export const HOME = Object.freeze({ pt: "index.html", en: "en/index.html" });

export const projectFile = (language, slug) => (language === "pt" ? `projetos/${slug}/index.html` : `en/projects/${slug}/index.html`);

export const read = (relativePath) => readFileSync(new URL(`../${relativePath}`, import.meta.url), "utf8");

const pageOf = (name, files) => ({ name, files, pt: read(files.pt), en: read(files.en) });

export const PAGES = Object.freeze([
  pageOf("início", HOME),
  ...projects.map(({ slug }) => pageOf(slug, { pt: projectFile("pt", slug), en: projectFile("en", slug) })),
]);

export const ACCESS_PAGE = Object.freeze(pageOf("pedido de acesso", { pt: "acesso/index.html", en: "en/access/index.html" }));

export const READER_PAGE = Object.freeze(pageOf("leitor", { pt: "leitor/index.html", en: "en/reader/index.html" }));

export const COPY_PAGE = Object.freeze(pageOf("registro da cópia", { pt: "copia/index.html", en: "en/copy/index.html" }));

const bothLanguages = ({ name, files, pt, en }) => [
  { name: `${name} em português`, language: "pt", file: files.pt, html: pt },
  { name: `${name} em inglês`, language: "en", file: files.en, html: en },
];

export const DOCUMENTS = Object.freeze(PAGES.flatMap(bothLanguages));

const UNLISTED = Object.freeze([ACCESS_PAGE, READER_PAGE, COPY_PAGE].flatMap(bothLanguages));

export const RESUME = Object.freeze({ name: "currículo", file: "curriculo/index.html", html: read("curriculo/index.html") });

export const EVERY_PAGE = Object.freeze([...DOCUMENTS, ...UNLISTED, RESUME]);

export const gzipSize = (relativePath) => gzipSync(readFileSync(new URL(`../${relativePath}`, import.meta.url))).length;

export function visibleText(html) {
  return html
    .replace(/<(script|style|template)\b[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export function numbers(html) {
  const found = visibleText(html).match(/\d[\d.,]*\d|\d/g) ?? [];
  return found.map((value) => value.replace(/[.,]/g, "")).sort();
}

export const attributeValues = (html, attribute) => [...html.matchAll(new RegExp(`\\s${attribute}="([^"]*)"`, "g"))].map((match) => match[1]);

export const externalLinks = (html) => [...new Set(attributeValues(html.replace(/<head>[\s\S]*?<\/head>/, ""), "href").filter((href) => /^https?:/.test(href)))].sort();

export function shape(html) {
  const body = html.slice(html.indexOf("<body"));
  return [...body.matchAll(/<([a-z][a-z0-9]*)\b([^>]*)>/g)].map(([, tag, attributes]) => {
    const classes = attributes.match(/\sclass="([^"]*)"/)?.[1] ?? "";
    return classes ? `${tag}.${classes.trim().split(/\s+/).join(".")}` : tag;
  });
}


export function customProperties(css) {
  const blocks = new Map();
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, selector, body] of withoutComments.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const declarations = blocks.get(selector.trim()) ?? {};
    for (const [, name, value] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) declarations[name] = value.trim();
    blocks.set(selector.trim(), declarations);
  }
  return blocks;
}

export function parseOklch(value) {
  const match = value.match(/^oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)\s*\)$/);
  if (!match) throw new Error(`Valor fora do formato oklch(L% C H): ${value}`);
  return { L: Number(match[1]) / 100, C: Number(match[2]), H: Number(match[3]) };
}

const gammaEncode = (channel) => (channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055);
const clamp01 = (channel) => Math.min(1, Math.max(0, channel));

function oklchToLinearSrgb({ L, C, H }) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export const oklchToSrgb = (color) => oklchToLinearSrgb(color).map((channel) => Math.round(gammaEncode(clamp01(channel)) * 255) / 255);

export const isInSrgbGamut = (color, tolerance = 0.0005) => oklchToLinearSrgb(color).every((channel) => channel >= -tolerance && channel <= 1 + tolerance);

function apcaLuminance([red, green, blue]) {
  const luminance = 0.2126729 * red ** 2.4 + 0.7151522 * green ** 2.4 + 0.072175 * blue ** 2.4;
  return luminance < 0.022 ? luminance + (0.022 - luminance) ** 1.414 : luminance;
}

export function apcaContrast(text, background) {
  const textY = apcaLuminance(text);
  const backgroundY = apcaLuminance(background);
  if (Math.abs(backgroundY - textY) < 0.0005) return 0;
  if (backgroundY > textY) {
    const contrast = (backgroundY ** 0.56 - textY ** 0.57) * 1.14;
    return contrast < 0.1 ? 0 : (contrast - 0.027) * 100;
  }
  const contrast = (backgroundY ** 0.65 - textY ** 0.62) * 1.14;
  return contrast > -0.1 ? 0 : Math.abs((contrast + 0.027) * 100);
}
