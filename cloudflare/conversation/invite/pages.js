import { page } from "../decision-page.js";
import { html } from "../../../build/html.mjs";
import { momentOf } from "./letter.js";
import { LONGEST, MINUTES, MOST_GUESTS } from "./request.js";

const PLACES = Object.freeze({ teams: "Teams", whatsapp: "WhatsApp", other: "Outro" });

const notice = (message) => message && html`<p role="alert">${message}</p>`;

const placeChoice = (chosen) => ([value, label]) => html`<label class="option"><input type="radio" name="place" value="${value}"${value === chosen && html` checked`}> ${label}</label>`;

const minutesChoice = (chosen) => (value) => html`<option value="${value}"${value === chosen && html` selected`}>${value} minutos</option>`;

export const absentPage = () => page("Página não encontrada", "", 404);

export const codePage = (status = 200, message = "") =>
  page(
    "Convite de reunião",
    html`${notice(message)}<form method="post">
<label>Código <input type="password" name="code" autocomplete="current-password" required autofocus></label>
<button type="submit">Entrar</button>
</form>`,
    status,
  );

export const formPage = (form, status = 200, message = "") =>
  page(
    "Convite de reunião",
    html`${notice(message)}<form method="post">
<input type="hidden" name="id" value="${form.id}"><input type="hidden" name="created" value="${form.created}">
<label>Assunto <input type="text" name="title" value="${form.title}" maxlength="${LONGEST.title}" required></label>
<label>E-mails dos convidados, até ${MOST_GUESTS} <textarea name="guests" rows="2" autocapitalize="off" spellcheck="false" required>${form.guests}</textarea></label>
<label>Dia <input type="date" name="date" value="${form.date}" required></label>
<label>Hora de Brasília <input type="time" name="time" value="${form.time}" required></label>
<label>Duração <select name="minutes">${MINUTES.map(minutesChoice(form.minutes))}</select></label>
<fieldset><legend>Local</legend>${Object.entries(PLACES).map(placeChoice(form.place))}</fieldset>
<label>Link do Teams ou outro local <input type="text" name="address" value="${form.address}" maxlength="${LONGEST.address}"></label>
<p class="hint">No WhatsApp, o convite leva o seu número. Deixe o campo acima vazio.</p>
<label>Recado, se quiser <textarea name="note" rows="3" maxlength="${LONGEST.note}">${form.note}</textarea></label>
<button type="submit">Enviar convite</button>
</form>`,
    status,
  );

export const sentPage = (invite) =>
  page("Convite enviado", html`<p>${invite.title}</p><p>${momentOf(invite)}</p><p>Foi para ${invite.guests.join(", ")} e uma cópia para você.</p><p>Precisa corrigir? Mande outro e peça para ignorarem este.</p><p><a href="/invite">Mandar outro</a></p>`);
