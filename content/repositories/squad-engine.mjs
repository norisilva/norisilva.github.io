import { agents, purpose } from "./questions.mjs";

const technologies = ["Python", "Git", "YAML", "JSONL"];

export default {
  pt: {
    name: "squad-engine",
    summary: "Motor que dá disciplina de engenharia a times agênticos dentro do repositório.",
    technologies,
    finds: "O modelo completo, a guarda que barra commit fora do domínio e um arquivo morto que se desfaz inteiro se algo falhar.",
    helps: "Python, Git e prática com agentes de IA.",
    base: "Ele parte de Git e prática com agentes de IA.",
    questions: [
      agents("pt"),
      {
        id: "handoff",
        title: "Dois agentes precisam passar trabalho um ao outro. Por onde ele passa?",
        options: { record: "Por um registro versionado no repositório", chat: "Pela conversa aberta", memory: "Pela memória de cada um" },
      },
      purpose("pt"),
    ],
  },
  en: {
    name: "squad-engine",
    summary: "Engine that brings engineering discipline to agentic teams inside the repository.",
    technologies,
    finds: "The complete model, the guard that stops commits outside their domain, and an archive that undoes itself entirely if anything fails.",
    helps: "Python, Git and practice with AI agents.",
    base: "It builds on Git and practice with AI agents.",
    questions: [
      agents("en"),
      {
        id: "handoff",
        title: "Two agents need to hand work to each other. Where does it go through?",
        options: { record: "A versioned record in the repository", chat: "The open chat", memory: "The memory of each one" },
      },
      purpose("en"),
    ],
  },
};
