import assert from "node:assert/strict";
import { test } from "node:test";
import { isCompanyLike, isNameLike, makesSense } from "../assets/js/sense.js";

const REAL = [
  "Meu time tem 12 serviços e as camadas vêm se misturando.",
  "Quero estudar Kafka e CDC para um projeto da faculdade",
  "No time de pagamentos, com quatro agentes.",
  "A guarda de commit, com os números das nossas histórias.",
  "curiosidade, quero ver como vc fez os testes em java",
  "Só curiosidade sobre arquitetura evolutiva",
  "We run 12 services and the layers keep mixing.",
  "I want to learn how ArchUnit rules are written",
  "Estudar ADR, DDD e SQL com exemplos reais",
  "Comparar com o nosso pipeline no AWS EMR",
  "Evaluating agent orchestration patterns",
  "Pesquisa acadêmica: orquestração multiagente, UFRGS",
  "Sou tech lead, avalio padrões",
  "Uso HTTPS, gRPC, MTLS, HTML com Kafka",
  "haha muito legal, queria entender o código por dentro",
];

const NONSENSE = [
  "aaaaaaaaaaaaaaaaaaaaaaaa",
  "asdf asdf asdf asdf asdf asdf",
  "asdfghjkl qwertyuiop zxcvbnm",
  "kjhgf dskjfh skdjfh ksjdhf ksdf",
  "de de de de de de de de",
  "teste teste teste teste teste",
  "fdaso gupe rima lota vepo cadu",
  "1234567890 1234567890 1234",
  "blá blá blá blá quero ver isso",
  "asdf quero ver o codigo de voces",
  "....................................",
  "blablabla blablabla o blablabla",
  "quero asdkjh qwpoeiru zmxncb lkjhgf",
];

test("frase de verdade passa, em português e em inglês", () => {
  for (const text of REAL) assert.equal(makesSense(text), true, text);
});

test("tecla batida, repetição e palavra inventada não passam", () => {
  for (const text of NONSENSE) assert.equal(makesSense(text), false, text);
});

test("nome e empresa aceitam grafias do mundo todo e recusam tecla batida", () => {
  for (const name of ["Ana Exemplo", "Ng Wei", "Krzysztof Schwartz", "José D'Ávila", "李小龙", "IBM", "3M", "XP Inc.", "Empresa Exemplo S.A.", "BTG Pactual", "UFRGS", "Aaron Lloyd", "Goldschmidt", "John Smith III", "Knightsbridge", "AAA"]) assert.equal(isNameLike(name), true, name);
  for (const name of ["asdf", "aaaa", "123", "....", "qwerty uiop", "sdkjfhskdjf"]) assert.equal(isNameLike(name), false, name);
  assert.deepEqual(["99", "Empresa Exemplo", "aaaa", "...."].map(isCompanyLike), [true, true, false, false]);
});
