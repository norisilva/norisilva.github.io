import { frequency, purpose } from "./questions.mjs";

const technologies = ["Python", "Git", "TOML", "Bandit"];

export default {
  pt: {
    name: "Tychoscope",
    summary: "Varredura de arquitetura e segurança que observa repositórios Python toda noite.",
    technologies,
    finds: "Contratos de arquitetura lidos sem executar o código, o ciclo de cada achado e um núcleo que obedece às próprias regras.",
    helps: "Python, Git e noção de dependência entre módulos.",
    base: "Ele parte de Python e Git no dia a dia.",
    questions: [
      frequency("pt", "python", "Como o Python aparece no seu trabalho?"),
      {
        id: "finding",
        title: "A varredura da noite mostra 200 achados antigos e 1 novo. Por onde você começa?",
        options: { new: "Pelo novo, com os antigos como linha de base", oldest: "Pelos antigos, em ordem de chegada", mute: "Silencio a varredura até sobrar tempo" },
      },
      purpose("pt"),
    ],
  },
  en: {
    name: "Tychoscope",
    summary: "Architecture and security scans that watch Python repositories every night.",
    technologies,
    finds: "Architecture contracts read without running the code, the life cycle of each finding, and a core that obeys its own rules.",
    helps: "Python, Git and a sense of how modules depend on each other.",
    base: "It builds on everyday Python and Git.",
    questions: [
      frequency("en", "python", "How does Python show up in your work?"),
      {
        id: "finding",
        title: "The nightly scan shows 200 old findings and 1 new one. Where do you start?",
        options: { new: "With the new one, keeping the old ones as a baseline", oldest: "With the old ones, in order of arrival", mute: "I mute the scan until there is time" },
      },
      purpose("en"),
    ],
  },
};
