import { html, toText } from "../../build/html.mjs";

const TIME_ZONE = "America/Sao_Paulo";
const WHEN = Object.freeze({ weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: TIME_ZONE });

const TEXTS = Object.freeze({
  pt: {
    locale: "pt-BR",
    subjects: { talk: "Palestra", mentoring: "Mentoria", research: "Pesquisa e desenvolvimento", coffee: "Café e troca de ideias", other: "Outro assunto" },
    confirmation: {
      subject: "Confirme seu e-mail",
      lines: ["Olá.", "Confirme este endereço para continuar a conversa com Nori Silva."],
      action: "Confirmar e continuar",
      note: "O link vale por 4 horas. Se o pedido não foi seu, ignore esta mensagem.",
    },
    decline: (when) => ({
      subject: "Sobre o horário pedido",
      lines: ["Olá.", `Obrigado pelo interesse. A conversa de ${when} não vai ser possível.`, "Nori Silva"],
    }),
    invitation: (subject) => `Conversa com Nori Silva: ${subject}`,
    greeting: ({ name, company, message }, subject) => `Olá, Nori. Sou ${name}, da ${company}. Assunto: ${subject}. ${message}`,
  },
  en: {
    locale: "en-US",
    subjects: { talk: "Talk", mentoring: "Mentoring", research: "Research and development", coffee: "Coffee and exchange of ideas", other: "Another subject" },
    confirmation: {
      subject: "Confirm your email",
      lines: ["Hello.", "Confirm this address to continue the conversation with Nori Silva."],
      action: "Confirm and continue",
      note: "The link is valid for 4 hours. If this request was not yours, ignore this message.",
    },
    decline: (when) => ({
      subject: "About the requested time",
      lines: ["Hello.", `Thank you for your interest. The conversation on ${when} will not be possible.`, "Nori Silva"],
    }),
    invitation: (subject) => `Conversation with Nori Silva: ${subject}`,
    greeting: ({ name, company, message }, subject) => `Hello, Nori. I am ${name}, from ${company}. Subject: ${subject}. ${message}`,
  },
});

const DECIDE = "Confirmar ou recusar";

const PAGE_STYLE = "margin:0 auto;max-width:34rem;padding:2rem 1.25rem;font:17px/1.55 system-ui,sans-serif;color:#1d2433";
const ACTION_STYLE = "display:inline-block;margin:.25rem .5rem .25rem 0;padding:.8rem 1.5rem;border-radius:99px;background:#ffc867;color:#2b1d00;font-weight:600;text-decoration:none";

export const letter = ({ subject, lines, action, note }) => ({
  subject,
  html: toText(html`<div style="${PAGE_STYLE}">
${lines.map((line) => html`<p>${line}</p>`)}
${action && html`<p><a href="${action.href}" style="${ACTION_STYLE}">${action.label}</a></p>`}
${note && html`<p style="color:#566076;font-size:15px">${note}</p>`}
</div>`),
  text: [...lines, action && `${action.label}: ${action.href}`, note].filter(Boolean).join("\n\n"),
});

export const whenIs = (start, language) => new Intl.DateTimeFormat(TEXTS[language].locale, WHEN).format(new Date(start));

const subjectIn = (language, { subject }) => TEXTS[language].subjects[subject];

export const ownerTitle = (request) => `${subjectIn("pt", request)}: ${request.name}, ${request.company}`;

export const greeting = (request) => TEXTS[request.language].greeting(request, subjectIn(request.language, request));

export const invitation = (request) => ({ title: TEXTS[request.language].invitation(subjectIn(request.language, request)), description: toText(html`${request.message}`) });

export function confirmationLetter(language, href) {
  const { action: label, ...texts } = TEXTS[language].confirmation;
  return letter({ ...texts, action: { href, label } });
}

export const declineLetter = ({ language, start }) => letter(TEXTS[language].decline(whenIs(start, language)));

export const messageLetter = (request) => letter({ subject: ownerTitle(request), lines: [request.message, `E-mail confirmado: ${request.email}`], note: "Responda a esta mensagem para falar com a pessoa." });

export const bookingLetter = (request, start, href) =>
  letter({
    subject: ownerTitle(request),
    lines: [request.message, `E-mail confirmado: ${request.email}`, `Horário pedido: ${whenIs(start, "pt")}`],
    action: { href, label: DECIDE },
    note: "O pedido já está na sua agenda do Google, marcado como a confirmar.",
  });

export const bookingEntry = (request, href) => ({
  title: `A confirmar: ${subjectIn("pt", request)}, ${request.name}, ${request.company}`,
  description: toText(html`${request.message}<br><br>E-mail confirmado: ${request.email}<br><br><a href="${href}">${DECIDE}</a>`),
});
