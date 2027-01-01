import { frequency, purpose } from "./questions.mjs";

const technologies = ["Java 21", "Spring Boot", "OpenNLP", "Lucene", "JavaScript"];

export default {
  pt: {
    name: "CarePulse Hub",
    summary: "Relatórios de cuidado em tom neutro, com motor próprio de linguagem.",
    technologies,
    finds: "Uma análise de texto em etapas, dois modos de profundidade e a detecção de frases acusatórias pela gramática.",
    helps: "Java, Spring e curiosidade por processamento de linguagem.",
    base: "Ele parte de Java e Spring no dia a dia.",
    questions: [
      frequency("pt", "java", "Como o Java aparece no seu trabalho?"),
      {
        id: "tone",
        title: "O sistema encontra uma frase acusatória no relatório. O que ele deve fazer?",
        options: { send: "Enviar e registrar em log", erase: "Apagar a frase sem avisar", suggest: "Explicar o motivo e sugerir outra forma" },
      },
      purpose("pt"),
    ],
  },
  en: {
    name: "CarePulse Hub",
    summary: "Care reports in a neutral tone, with a purpose-built language engine.",
    technologies,
    finds: "Text analysis in steps, two levels of depth, and the detection of accusatory sentences through grammar.",
    helps: "Java, Spring and curiosity about language processing.",
    base: "It builds on everyday Java and Spring.",
    questions: [
      frequency("en", "java", "How does Java show up in your work?"),
      {
        id: "tone",
        title: "The system finds an accusatory sentence in the report. What should it do?",
        options: { send: "Send it and write it to a log", erase: "Delete the sentence without notice", suggest: "Explain why and suggest another way" },
      },
      purpose("en"),
    ],
  },
};
