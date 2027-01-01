export const EVOLUTIONARY_ARCHITECTURE = "evolutionary-architecture";

export const REPOSITORIES = Object.freeze({
  [EVOLUTIONARY_ARCHITECTURE]: {
    pt: {
      name: "Arquitetura evolutiva na prática",
      summary: "Fitness functions que vigiam a arquitetura a cada build.",
      technologies: ["Java 21", "Spring Boot", "ArchUnit", "OpenAPI", "k6", "Docker"],
      finds: "Regras de arquitetura escritas como teste, um legado congelado sem travar o código novo e limites para agentes de IA.",
      helps: "Java no dia a dia, testes automatizados e noção de camadas.",
      base: "Ele parte de Java e testes no dia a dia.",
      questions: [
        { id: "java", title: "Como o Java aparece no seu trabalho?", options: { weekly: "Uso toda semana", project: "Já usei em projeto", starting: "Estou começando" } },
        {
          id: "rule",
          title: "Uma regra de arquitetura quebra o build na véspera da entrega. Qual é o primeiro passo?",
          options: { disable: "Desligar a regra e seguir", understand: "Entender a violação com o time", exception: "Abrir exceção permanente" },
        },
        { id: "use", title: "O que você quer fazer com o código?", options: { study: "Estudar e aplicar no time", contribute: "Contribuir", product: "Usar em um produto" } },
      ],
    },
    en: {
      name: "Evolutionary architecture in practice",
      summary: "Fitness functions that watch over the architecture on every build.",
      technologies: ["Java 21", "Spring Boot", "ArchUnit", "OpenAPI", "k6", "Docker"],
      finds: "Architecture rules written as tests, legacy code frozen without holding back new code, and limits for AI agents.",
      helps: "Everyday Java, automated testing and a sense of layers.",
      base: "It builds on everyday Java and testing.",
      questions: [
        { id: "java", title: "How does Java show up in your work?", options: { weekly: "I use it every week", project: "I have used it in a project", starting: "I am starting out" } },
        {
          id: "rule",
          title: "An architecture rule breaks the build the day before the delivery. What is the first step?",
          options: { disable: "Turn the rule off and move on", understand: "Understand the violation with the team", exception: "Open a permanent exception" },
        },
        { id: "use", title: "What do you want to do with the code?", options: { study: "Study it and apply it with my team", contribute: "Contribute", product: "Use it in a product" } },
      ],
    },
  },
});
