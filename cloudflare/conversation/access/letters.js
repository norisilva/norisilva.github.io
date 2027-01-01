import { REPOSITORIES } from "../../../content/repositories.mjs";
import { letter } from "../letters.js";

const TEXTS = Object.freeze({
  pt: {
    locale: "pt-BR",
    confirmation: (item) => ({
      subject: "Confirme seu e-mail",
      lines: ["Olá.", `Confirme este endereço para continuar com ${item}.`],
      action: "Confirmar e continuar",
      note: "O link vale por 4 horas. Se o pedido não foi seu, ignore esta mensagem.",
    }),
    granted: ({ person, item, day }) => ({
      subject: "Seu acesso foi liberado",
      lines: [`Olá, ${person}.`, `O acesso a ${item} está liberado.`],
      action: "Abrir o leitor",
      note: `O link é pessoal e vale até ${day}. O combinado: citar a autoria e não redistribuir o código.`,
    }),
    copy: ({ person, item, number, day }) => ({
      subject: "Sua cópia está pronta",
      lines: [`Olá, ${person}.`, `A cópia nº ${number} de ${item} está registrada em seu nome. Você pode usar, modificar e refazer, mantendo a referência e a licença.`],
      action: "Baixar a minha cópia",
      note: `O link é pessoal e vale até ${day}.`,
    }),
    declined: ({ person, item }) => ({
      subject: "Sobre o seu pedido de acesso",
      lines: [`Olá, ${person}.`, `Obrigado pelo interesse em ${item}. Desta vez o acesso não será liberado.`, "Nori Silva"],
    }),
  },
  en: {
    locale: "en-US",
    confirmation: (item) => ({
      subject: "Confirm your email",
      lines: ["Hello.", `Confirm this address to continue with ${item}.`],
      action: "Confirm and continue",
      note: "The link is valid for 4 hours. If this request was not yours, ignore this message.",
    }),
    granted: ({ person, item, day }) => ({
      subject: "Your access is open",
      lines: [`Hello, ${person}.`, `Your access to ${item} is open.`],
      action: "Open the reader",
      note: `The link is personal and valid until ${day}. The agreement: credit the author and do not redistribute the code.`,
    }),
    copy: ({ person, item, number, day }) => ({
      subject: "Your copy is ready",
      lines: [`Hello, ${person}.`, `Copy no. ${number} of ${item} is registered in your name. You may use, modify and rebuild it, keeping the reference and the license.`],
      action: "Download my copy",
      note: `The link is personal and valid until ${day}.`,
    }),
    declined: ({ person, item }) => ({
      subject: "About your access request",
      lines: [`Hello, ${person}.`, `Thank you for your interest in ${item}. Access will not be granted this time.`, "Nori Silva"],
    }),
  },
});

const TIME_ZONE = "America/Sao_Paulo";

export const nameOf = (item, language = "pt") => REPOSITORIES[item][language].name;

export const dayOf = (instant, language = "pt") => new Intl.DateTimeFormat(TEXTS[language].locale, { day: "numeric", month: "long", timeZone: TIME_ZONE }).format(instant);

const NUMBER_LENGTH = 4;

export const copyNumber = (number) => String(number).padStart(NUMBER_LENGTH, "0");

export const accessTitle = ({ mode, name, company }) => `Pedido de ${mode === "use" ? "cópia" : "acesso"}: ${name}, ${company}`;

const withAction = ({ action: label, ...texts }, href) => letter({ ...texts, action: { href, label } });

const personIn = ({ name, item, language }) => ({ person: name.split(" ")[0], item: nameOf(item, language) });

export const accessConfirmationLetter = ({ language, item }, href) => withAction(TEXTS[language].confirmation(nameOf(item, language)), href);

export const grantedLetter = (request, until, href) => withAction(TEXTS[request.language].granted({ ...personIn(request), day: dayOf(until, request.language) }), href);

export const copyLetter = (request, number, until, href) => withAction(TEXTS[request.language].copy({ ...personIn(request), number: copyNumber(number), day: dayOf(until, request.language) }), href);

export const declinedLetter = (request) => letter(TEXTS[request.language].declined(personIn(request)));

const copySummary = ({ item, place, change, email }) => [nameOf(item), `Onde vai usar: ${place}`, `O que vai aproveitar e mudar: ${change}`, `E-mail confirmado: ${email}`];

function readingSummary({ item, answers, reason, email }, matches) {
  const { questions } = REPOSITORIES[item].pt;
  return [
    nameOf(item),
    `Afinidade: ${matches} de ${questions.length}`,
    ...questions.map(({ id, title, options }, index) => `${index + 1}. ${title} ${options[answers[id]]}.`),
    `Motivo: ${reason}`,
    `E-mail confirmado: ${email}`,
  ];
}

export const requestSummary = (request, matches) => (request.mode === "use" ? copySummary(request) : readingSummary(request, matches));

export const accessRequestLetter = (request, href) =>
  letter({
    subject: accessTitle(request),
    lines: requestSummary(request),
    action: { href, label: "Liberar ou recusar" },
    note: "O link só mostra o pedido. A decisão vale no clique dentro da página.",
  });

export const logLetter = (request, matches, until, href) =>
  letter({
    subject: `Leitura liberada: ${request.name}, ${request.company}`,
    lines: [...requestSummary(request, matches), `Vale até ${dayOf(until)}.`],
    action: { href, label: "Ver o registro" },
    note: "A leitura já está aberta. A página mostra o que a pessoa abriu e permite encerrar o acesso.",
  });

export const copyNoticeLetter = (request, number) =>
  letter({
    subject: `Cópia nº ${copyNumber(number)}: ${request.name}, ${request.company}`,
    lines: copySummary(request),
    note: "O registro fica no banco do serviço.",
  });
