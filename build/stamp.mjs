import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { html, raw } from "./html.mjs";

const STAMP_LENGTH = 8;

function fingerprint(root) {
  const hash = createHash("sha256");
  for (const folder of ["css", "js"]) {
    for (const name of readdirSync(new URL(`assets/${folder}/`, root)).sort()) {
      hash.update(name).update(readFileSync(new URL(`assets/${folder}/${name}`, root), "utf8").replaceAll("\r\n", "\n"));
    }
  }
  return hash.digest("hex").slice(0, STAMP_LENGTH);
}

export function createStamp(root) {
  const version = fingerprint(root);
  const stamped = (path) => `${path}?v=${version}`;
  const modules = readdirSync(new URL("assets/js/", root)).sort().map((name) => `/assets/js/${name}`);
  const imports = Object.fromEntries(modules.map((path) => [path, stamped(path)]));
  stamped.importMap = html`<script type="importmap">${raw(JSON.stringify({ imports }))}</script>`;
  return stamped;
}
