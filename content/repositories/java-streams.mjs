import { purpose } from "./questions.mjs";

const technologies = ["Java", "Streams", "Lombok", "Maven"];

export default {
  pt: {
    name: "Java Streams e Clean Code",
    summary: "O exemplo da palestra: código Java conciso e legível.",
    technologies,
    finds: "Uma lista filtrada, transformada e anunciada em uma leitura só, com um modelo sem código repetido.",
    helps: "Java básico e vontade de escrever menos.",
    base: "Ele parte de Java básico.",
    questions: [
      {
        id: "list",
        title: "Como você percorre uma lista em Java?",
        options: { stream: "Com Streams, quando fica mais claro", loop: "Com for, quase sempre", none: "Ainda não escrevo Java" },
      },
      {
        id: "reading",
        title: "Uma sequência de Streams ficou difícil de ler. O que você faz?",
        options: { comment: "Explico em um comentário", split: "Separo em passos com nome", keep: "Deixo, porque é mais curta" },
      },
      purpose("pt"),
    ],
  },
  en: {
    name: "Java Streams and Clean Code",
    summary: "The example from the talk: concise and readable Java code.",
    technologies,
    finds: "A list filtered, transformed and announced in a single reading, with a model free of repeated code.",
    helps: "Basic Java and the will to write less.",
    base: "It builds on basic Java.",
    questions: [
      {
        id: "list",
        title: "How do you go through a list in Java?",
        options: { stream: "With Streams, when it is clearer", loop: "With a for loop, almost always", none: "I do not write Java yet" },
      },
      {
        id: "reading",
        title: "A chain of Streams became hard to read. What do you do?",
        options: { comment: "I explain it in a comment", split: "I split it into named steps", keep: "I keep it, because it is shorter" },
      },
      purpose("en"),
    ],
  },
};
