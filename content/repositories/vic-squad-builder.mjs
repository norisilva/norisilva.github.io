import { purpose } from "./questions.mjs";

const technologies = ["Python", "TypeScript", "ArchUnit", "k6"];

export default {
  pt: {
    name: "Vic Squad Builder",
    summary: "Fábrica que entrevista o time, monta a squad agêntica e a governa.",
    technologies,
    finds: "O mapa do que cada agente pode e não pode, as catracas entre fases e o núcleo que instala a squad sem sobrescrever o que já existe.",
    helps: "Python, prática de time ágil e noção de papéis bem definidos.",
    base: "Ele parte de prática em time de software.",
    questions: [
      {
        id: "role",
        title: "Qual é o seu papel no time?",
        options: { build: "Desenvolvo ou testo", lead: "Lidero ou defino arquitetura", watch: "Acompanho de fora" },
      },
      {
        id: "gate",
        title: "Uma fase não cumpriu o critério de saída, e o prazo é amanhã. O que acontece?",
        options: { advance: "Avança e corrige depois", stop: "Para, e o time decide com o que falta à vista", change: "O critério muda para caber no prazo" },
      },
      purpose("pt"),
    ],
  },
  en: {
    name: "Vic Squad Builder",
    summary: "Factory that interviews the team, assembles the agentic squad and governs it.",
    technologies,
    finds: "The map of what each agent may and may not do, the gates between phases, and the core that installs the squad without overwriting what exists.",
    helps: "Python, agile team practice and a sense of well-defined roles.",
    base: "It builds on practice in a software team.",
    questions: [
      {
        id: "role",
        title: "What is your role in the team?",
        options: { build: "I develop or test", lead: "I lead or define architecture", watch: "I follow from the outside" },
      },
      {
        id: "gate",
        title: "A phase did not meet its exit criteria, and the deadline is tomorrow. What happens?",
        options: { advance: "It moves on and gets fixed later", stop: "It stops, and the team decides with the gaps in sight", change: "The criteria change to fit the deadline" },
      },
      purpose("en"),
    ],
  },
};
