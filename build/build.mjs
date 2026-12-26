import { mkdirSync, writeFileSync } from "node:fs";
import { renderSite } from "./pages.mjs";

const root = new URL("../", import.meta.url);

for (const { file, text } of renderSite(root)) {
  const target = new URL(file, root);
  mkdirSync(new URL(".", target), { recursive: true });
  writeFileSync(target, text);
  console.log(file);
}
