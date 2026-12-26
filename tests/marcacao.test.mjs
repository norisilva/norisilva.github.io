import { test } from "node:test";
import assert from "node:assert/strict";
import { html, raw } from "../build/html.mjs";

test("texto comum sai escapado", () => {
  assert.equal(String(html`<p title="${'a "b"'}">${"x < y & z"}</p>`), '<p title="a &quot;b&quot;">x &lt; y &amp; z</p>');
});

test("marcação dentro de marcação não é escapada de novo", () => {
  assert.equal(String(html`<ul>${html`<li>${"1 & 2"}</li>`}</ul>`), "<ul><li>1 &amp; 2</li></ul>");
});

test("lista sai em linhas, para vizinhos nunca colarem", () => {
  assert.equal(String(html`${["a", "b"].map((name) => html`<i>${name}</i>`)}`), "<i>a</i>\n<i>b</i>");
});

test("ausência não escreve nada e zero continua zero", () => {
  assert.equal(String(html`[${null}${undefined}${false}${0}]`), "[0]");
});

test("raw entrega o trecho como está", () => {
  assert.equal(String(html`${raw("<br>")}`), "<br>");
});
