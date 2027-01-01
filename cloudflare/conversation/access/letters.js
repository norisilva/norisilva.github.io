import { REPOSITORIES } from "../../../content/repositories.mjs";
import { letter } from "../letters.js";

const TEXTS = Object.freeze({
  pt: {
    locale: "pt-BR",
    confirmation: (item) => ({
      subject: "Confirme seu e-mail",
      lines: ["Olá.", `Confirme este endereço para enviar o pedido de acesso a ${item}.`],
      action: "Confirmar e continuar",
      note: "O link vale por 4 horas. Se o pedido não foi seu, ignore esta mensagem.",
    }),
    granted: ({ person, item, day }) => ({
      subject: "Seu acesso foi liberado",
      lines: [`Olá, ${person}.`, `O acesso a ${item} está liberado.`],
      action: "Abrir o leitor",
      note: `O link é pessoal e vale até ${day}. O combinado: citar a autoria e não redistribuir o código.`,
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
      lines: ["Hello.", `Confirm this address to send the access request for ${item}.`],
      action: "Confirm and continue",
      note: "The link is valid for 4 hours. If this request was not yours, ignore this message.",
    }),
    granted: ({ person, item, day }) => ({
      subject: "Your access is open",
      lines: [`Hello, ${person}.`, `Your access to ${item} is open.`],
      action: "Open the reader",
      note: `The link is personal and valid until ${day}. The agreement: credit the author and do not redistribute the code.`,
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

export const accessTitle = ({ name, company }) => `Pedido de acesso: ${name}, ${company}`;

const withAction = ({ action: label, ...texts }, href) => letter({ ...texts, action: { href, label } });

const personIn = ({ name, item, language }) => ({ person: name.split(" ")[0], item: nameOf(item, language) });

export const accessConfirmationLetter = ({ language, item }, href) => withAction(TEXTS[language].confirmation(nameOf(item, language)), href);

export const grantedLetter = (request, until, href) => withAction(TEXTS[request.language].granted({ ...personIn(request), day: dayOf(until, request.language) }), href);

export const declinedLetter = (request) => letter(TEXTS[request.language].declined(personIn(request)));

export function requestSummary({ item, answers, reason, email }, matches) {
  const { questions } = REPOSITORIES[item].pt;
  return [
    nameOf(item),
    `Afinidade: ${matches} de ${questions.length}`,
    ...questions.map(({ id, title, options }, index) => `${index + 1}. ${title} ${options[answers[id]]}.`),
    `Motivo: ${reason}`,
    `E-mail confirmado: ${email}`,
  ];
}

export const accessRequestLetter = (request, matches, href) =>
  letter({
    subject: accessTitle(request),
    lines: requestSummary(request, matches),
    action: { href, label: "Liberar ou recusar" },
    note: "O link só mostra o pedido. A decisão vale no clique dentro da página.",
  });

export const logLetter = (request, until, href) =>
  letter({
    subject: `Acesso liberado: ${request.name}, ${request.company}`,
    lines: [`${nameOf(request.item)}, até ${dayOf(until)}.`],
    action: { href, label: "Ver o registro" },
    note: "A página mostra o que a pessoa abriu e permite encerrar o acesso.",
  });
