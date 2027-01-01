import { frequency, purpose } from "./questions.mjs";

const technologies = ["Java 25", "Quarkus", "CloudEvents", "Redis", "PostgreSQL", "OpenTelemetry"];

export default {
  pt: {
    name: "Open Agnostic Data Platform",
    summary: "Plataforma de dados e eventos em células, independente de nuvem.",
    technologies,
    finds: "Um envelope único para todo evento, a entrada que não processa o mesmo pedido duas vezes e cenários escritos antes do código.",
    helps: "Java, mensageria e noção de consistência eventual.",
    base: "Ele parte de eventos e mensageria.",
    questions: [
      frequency("pt", "events", "Como eventos e mensageria aparecem no seu trabalho?"),
      {
        id: "repeated",
        title: "O mesmo pedido chega duas vezes. O que a plataforma deve fazer?",
        options: { once: "Reconhecer a chave e processar uma vez", both: "Processar os dois", neither: "Recusar os dois" },
      },
      purpose("pt"),
    ],
  },
  en: {
    name: "Open Agnostic Data Platform",
    summary: "Cell-based data and event platform, independent of any cloud.",
    technologies,
    finds: "One envelope for every event, an entry point that does not process the same request twice, and scenarios written before the code.",
    helps: "Java, messaging and a sense of eventual consistency.",
    base: "It builds on events and messaging.",
    questions: [
      frequency("en", "events", "How do events and messaging show up in your work?"),
      {
        id: "repeated",
        title: "The same request arrives twice. What should the platform do?",
        options: { once: "Recognize the key and process it once", both: "Process both", neither: "Refuse both" },
      },
      purpose("en"),
    ],
  },
};
