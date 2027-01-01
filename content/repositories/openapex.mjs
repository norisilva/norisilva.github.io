import { frequency, purpose } from "./questions.mjs";

const technologies = ["Python", "Tkinter", "UDP", "Playwright"];

export default {
  pt: {
    name: "OpenApex",
    summary: "Telemetria, previsão de pneus e acessibilidade para F1\u00a024 e F1\u00a025.",
    technologies,
    finds: "A leitura dos pacotes do jogo, a previsão de desgaste com o seu teste e as regras que suavizam o carro para quem joga com menos força.",
    helps: "Python e curiosidade por jogos de corrida.",
    base: "Ele parte de Python no dia a dia.",
    questions: [
      frequency("pt", "python", "Como o Python aparece no seu trabalho?"),
      {
        id: "calibration",
        title: "Na primeira volta ainda não há desgaste medido. O que a janela deve mostrar?",
        options: { calibrating: "Que a previsão ainda está calibrando", borrowed: "A previsão da última corrida", zero: "Desgaste zero até o fim" },
      },
      purpose("pt"),
    ],
  },
  en: {
    name: "OpenApex",
    summary: "Telemetry, tire prediction and accessibility for F1\u00a024 and F1\u00a025.",
    technologies,
    finds: "How the game packets are read, the wear prediction with its test, and the rules that soften the car for people who play with less strength.",
    helps: "Python and curiosity about racing games.",
    base: "It builds on everyday Python.",
    questions: [
      frequency("en", "python", "How does Python show up in your work?"),
      {
        id: "calibration",
        title: "On the first lap there is no measured wear yet. What should the window show?",
        options: { calibrating: "That the prediction is still calibrating", borrowed: "The prediction from the last race", zero: "Zero wear until the end" },
      },
      purpose("en"),
    ],
  },
};
