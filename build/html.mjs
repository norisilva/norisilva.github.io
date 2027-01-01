import { createHash } from "node:crypto";

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

class Markup {
  constructor(text) {
    this.text = text;
  }

  toString() {
    return this.text;
  }
}

const escape = (text) => text.replace(/[&<>"]/g, (character) => ENTITIES[character]);

function render(value) {
  if (value === null || value === undefined || value === false) return "";
  if (value instanceof Markup) return value.text;
  if (Array.isArray(value)) return value.map(render).join("\n");
  return escape(String(value));
}

export const raw = (text) => new Markup(text);

export const classes = (...names) => names.filter(Boolean).join(" ");

export const toText = (markup) => markup.text.replace(/^[ \t]*\n/gm, "");

export const html = (strings, ...values) => raw(String.raw({ raw: strings }, ...values.map(render)));

export const inlineScript = (body, type) => ({
  markup: html`<script${type && html` type="${type}"`}>${raw(body)}</script>`,
  hash: `sha256-${createHash("sha256").update(body).digest("base64")}`,
});
