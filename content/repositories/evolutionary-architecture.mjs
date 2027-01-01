import { frequency, purpose } from "./questions.mjs";

const technologies = ["Java 21", "Spring Boot", "ArchUnit", "OpenAPI", "k6", "Docker"];

export default {
  pt: {
    name: "Arquitetura evolutiva na prática",
    summary: "Fitness functions que vigiam a arquitetura a cada build.",
    technologies,
    finds: "Regras de arquitetura escritas como teste, um legado congelado sem travar o código novo e limites para agentes de IA.",
    helps: "Java no dia a dia, testes automatizados e noção de camadas.",
    base: "Ele parte de Java e testes no dia a dia.",
    questions: [
      frequency("pt", "java", "Como o Java aparece no seu trabalho?"),
      {
        id: "rule",
        title: "Uma regra de arquitetura quebra o build na véspera da entrega. Qual é o primeiro passo?",
        options: { disable: "Desligar a regra e seguir", understand: "Entender a violação com o time", exception: "Abrir exceção permanente" },
      },
      purpose("pt"),
    ],
  },
  en: {
    name: "Evolutionary architecture in practice",
    summary: "Fitness functions that watch over the architecture on every build.",
    technologies,
    finds: "Architecture rules written as tests, legacy code frozen without holding back new code, and limits for AI agents.",
    helps: "Everyday Java, automated testing and a sense of layers.",
    base: "It builds on everyday Java and testing.",
    questions: [
      frequency("en", "java", "How does Java show up in your work?"),
      {
        id: "rule",
        title: "An architecture rule breaks the build the day before the delivery. What is the first step?",
        options: { disable: "Turn the rule off and move on", understand: "Understand the violation with the team", exception: "Open a permanent exception" },
      },
      purpose("en"),
    ],
  },
};
