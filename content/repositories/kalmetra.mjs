import { frequency, purpose } from "./questions.mjs";

const install = "pip install kalmetra";
const technologies = ["Python", "TypeScript", "FastAPI", "SQLite", "OpenAPI"];

export default {
  pt: {
    name: "Kalmetra",
    summary: "Telemetria que vira alerta por som e na tela, com replay determinístico.",
    technologies,
    install,
    finds: "O módulo de acessibilidade por dentro: alertas com prazo e prioridade, preferências de cada pessoa e testes que protegem as camadas.",
    helps: "Python ou TypeScript e noção de dados em tempo real.",
    base: "Ele parte de dados em tempo real.",
    questions: [
      frequency("pt", "stream", "Como dados em tempo real aparecem no seu trabalho?"),
      {
        id: "late",
        title: "Um alerta sonoro só pode tocar dois segundos depois do fato. O que fazer com ele?",
        options: { play: "Tocar mesmo assim", drop: "Descartar, porque já não ajuda", queue: "Guardar para tocar mais tarde" },
      },
      purpose("pt"),
    ],
  },
  en: {
    name: "Kalmetra",
    summary: "Telemetry that becomes alerts by sound and on screen, with deterministic replay.",
    technologies,
    install,
    finds: "The accessibility module from the inside: alerts with deadline and priority, each person's preferences, and tests that protect the layers.",
    helps: "Python or TypeScript and a sense of real-time data.",
    base: "It builds on real-time data.",
    questions: [
      frequency("en", "stream", "How does real-time data show up in your work?"),
      {
        id: "late",
        title: "A sound alert can only play two seconds after the fact. What should be done with it?",
        options: { play: "Play it anyway", drop: "Drop it, because it no longer helps", queue: "Keep it to play later" },
      },
      purpose("en"),
    ],
  },
};
