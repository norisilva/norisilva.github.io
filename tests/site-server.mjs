import { existsSync, readFileSync } from "node:fs";
import { extname } from "node:path";
import { ROOT } from "./helpers.mjs";

const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2" };

export function readSite(path) {
  const file = `${ROOT}${path.endsWith("/") ? `${path}index.html` : path}`;
  return existsSync(file) ? readFileSync(file) : undefined;
}

export function sendContent(response, path, content) {
  response.writeHead(content === undefined ? 404 : 200, { "Content-Type": TYPES[extname(path) || ".html"] ?? "application/octet-stream" }).end(content);
}
