const FREQUENCY = Object.freeze({
  pt: { weekly: "Uso toda semana", project: "Já usei em projeto", starting: "Estou começando" },
  en: { weekly: "I use it every week", project: "I have used it in a project", starting: "I am starting out" },
});

const PURPOSE = Object.freeze({
  pt: { id: "use", title: "O que você quer fazer com o código?", options: { study: "Estudar ou matar a curiosidade", contribute: "Contribuir", product: "Usar em um produto" } },
  en: { id: "use", title: "What do you want to do with the code?", options: { study: "Study it or satisfy my curiosity", contribute: "Contribute", product: "Use it in a product" } },
});

const AGENTS = Object.freeze({
  pt: { id: "agents", title: "Como agentes de IA aparecem no seu trabalho?", options: { daily: "Todo dia, em projeto real", trial: "Em testes e estudos", never: "Ainda não uso" } },
  en: { id: "agents", title: "How do AI agents show up in your work?", options: { daily: "Every day, on a real project", trial: "In trials and studies", never: "I do not use them yet" } },
});

export const frequency = (language, id, title) => ({ id, title, options: FREQUENCY[language] });
export const purpose = (language) => PURPOSE[language];
export const agents = (language) => AGENTS[language];
