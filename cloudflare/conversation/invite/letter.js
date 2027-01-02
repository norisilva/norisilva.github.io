import { letter, whenIs } from "../letters.js";
import { calendarFile } from "./calendar-file.js";

const toBase64 = (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));

const entrance = (place) => place.match(/https:\/\/\S+$/)?.[0];

export const momentOf = ({ start, minutes }) => `${whenIs(start, "pt")}, horário de Brasília. Duração: ${minutes} minutos.`;

export function inviteLetter(invite, organizer) {
  const { title, note, place } = invite;
  const href = entrance(place);
  return {
    ...letter({
      subject: `Convite: ${title}`,
      lines: ["Olá.", `Nori Silva convida você para: ${title}`, momentOf(invite), place !== href && `Local: ${place}`, note].filter(Boolean),
      action: href && { href, label: place.startsWith("WhatsApp") ? "Falar no WhatsApp" : "Entrar na reunião" },
      note: "O convite está anexado. Abra o arquivo para pôr na sua agenda.",
    }),
    attachments: [{ filename: "convite.ics", content: toBase64(calendarFile(invite, organizer)), content_type: "text/calendar; charset=utf-8; method=REQUEST" }],
  };
}
