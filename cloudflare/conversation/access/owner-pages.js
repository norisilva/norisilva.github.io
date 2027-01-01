import { html } from "../../../build/html.mjs";
import { page } from "../decision-page.js";
import { accessTitle, copyNumber, dayOf, nameOf, requestSummary } from "./letters.js";

const MOMENT = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });

const momentOf = (instant) => MOMENT.format(instant).replace(" de ", " ").replace(".", "").replace(/(\d+):(\d+)$/, "$1h$2");

const fileName = (path) => path.split("/").at(-1);

export const accessQuestionPage = (request, matches) =>
  page(accessTitle(request), html`${requestSummary(request, matches).map((line) => html`<p>${line}</p>`)}<form method="post"><button name="choice" value="accept">Liberar</button><button name="choice" value="decline">Recusar</button></form>`);

export const grantedPage = ({ until, log }) => page("Acesso liberado", html`<p>A pessoa recebeu o link pessoal, que vale até ${dayOf(until)}.</p><p><a href="${log}">Ver o registro</a></p>`);

export const copiedPage = (number) => page("Cópia liberada", html`<p>Cópia nº ${copyNumber(number)}, registrada. A pessoa recebeu o link para baixar, que vale por 7 dias.</p>`);

export const refusedPage = () => page("Pedido recusado", html`<p>A pessoa foi avisada.</p>`);

export const answeredPage = () => page("Pedido encerrado", html`<p>Este pedido já foi respondido ou o link venceu.</p>`, 410);

export const missingLogPage = () => page("Registro encerrado", html`<p>Este link venceu.</p>`, 410);

export const undonePage = () => page("Não foi possível concluir", html`<p>O pedido continua aberto. Use o mesmo link de novo em alguns minutos.</p>`, 502);

export const offPage = () => page("Acesso desligado", html`<p>Falta configurar o serviço de acesso.</p>`, 503);

const openingRow = ({ path, openedAt, times }) => html`<tr><td>${fileName(path)}</td><td>${momentOf(openedAt)}${times > 1 && `, ${times} vezes`}</td></tr>`;

function situationOf({ until, endedAt }, now) {
  if (endedAt) return `encerrado em ${dayOf(endedAt)}`;
  return until > now ? `vale até ${dayOf(until)}` : `terminou em ${dayOf(until)}`;
}

export function logPage(record, openings, now) {
  const isActive = !record.endedAt && record.until > now;
  return page(`${record.name}, ${record.company}`, html`<p>${nameOf(record.item)}. Liberado em ${dayOf(record.grantedAt)}, ${situationOf(record, now)}. Abriu ${openings.length} de ${record.total} arquivos.</p>
<table>${openings.map(openingRow)}</table>
${isActive && html`<form method="post"><button name="choice" value="end">Encerrar acesso agora</button></form>`}`);
}
