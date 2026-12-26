import { test } from "node:test";
import assert from "node:assert/strict";
import { fold, rank } from "../assets/js/search.js";

const item = (label, group) => ({ label, group });
const ITEMS = [
  item("Trajetória", "Seção"),
  item("Método", "Seção"),
  item("Contato", "Seção"),
  item("Mônaco", "Circuito"),
  item("Monza", "Circuito"),
  item("Arquitetura como Código", "Palestra"),
  item("Java Streams e Clean Code", "Palestra"),
  item("Copiar e-mail", "Ação"),
];
const labels = (items) => items.map((entry) => entry.label);

test("a busca ignora acento, caixa e espaço sobrando", () => {
  assert.equal(fold("  Trajetória  "), "trajetoria");
  assert.equal(fold("MÔNACO"), "monaco");
  assert.deepEqual(labels(rank(ITEMS, "monaco")), ["Mônaco"]);
});

test("busca vazia devolve tudo, na ordem da página", () => {
  assert.deepEqual(rank(ITEMS, ""), ITEMS);
  assert.deepEqual(rank(ITEMS, "   "), ITEMS);
});

test("quem começa com o texto vem antes de quem só o contém", () => {
  assert.deepEqual(labels(rank(ITEMS, "co")), ["Contato", "Copiar e-mail", "Arquitetura como Código", "Java Streams e Clean Code", "Mônaco"]);
});

test("começo de palavra vem antes de meio de palavra", () => {
  assert.deepEqual(labels(rank(ITEMS, "cl")), ["Java Streams e Clean Code"]);
  assert.deepEqual(labels(rank(ITEMS, "mon")), ["Mônaco", "Monza"]);
});

test("com várias palavras, todas precisam aparecer", () => {
  assert.deepEqual(labels(rank(ITEMS, "java code")), ["Java Streams e Clean Code"]);
  assert.deepEqual(rank(ITEMS, "java monza"), []);
});

test("o nome do grupo também encontra, depois de quem casa pelo próprio nome", () => {
  assert.deepEqual(labels(rank(ITEMS, "circuito")), ["Mônaco", "Monza"]);
  assert.deepEqual(labels(rank(ITEMS, "palestra")), ["Arquitetura como Código", "Java Streams e Clean Code"]);
});

test("quem só casa pelo grupo fica atrás de quem casa pelo nome, mesmo vindo antes na página", () => {
  const items = [item("Trajetória", "Seção"), item("Comparação da seção", "Palestra")];
  assert.deepEqual(labels(rank(items, "secao")), ["Comparação da seção", "Trajetória"]);
});

test("palavra com hífen é encontrada com e sem ele", () => {
  assert.deepEqual(labels(rank(ITEMS, "email")), ["Copiar e-mail"]);
  assert.deepEqual(labels(rank(ITEMS, "e-mail")), ["Copiar e-mail"]);
});

test("sem resultado, a lista vem vazia", () => {
  assert.deepEqual(rank(ITEMS, "xyz"), []);
});
