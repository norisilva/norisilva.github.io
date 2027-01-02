const LINE_BYTES = 74;
const MINUTE = 60_000;

const encoder = new TextEncoder();

const utc = (instant) => new Date(instant).toISOString().replace(/[-:]|\.\d{3}/g, "");

const escaped = (text) => text.replace(/[\\;,]/g, (character) => `\\${character}`);

function folded(line) {
  const parts = [""];
  let size = 0;
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (size + bytes > LINE_BYTES) {
      parts.push("");
      size = 0;
    }
    parts[parts.length - 1] += character;
    size += bytes;
  }
  return parts.join("\r\n ");
}

export const calendarFile = ({ uid, created, title, note, place, start, minutes, guests }, organizer) =>
  [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Nori Silva//Convite//PT",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:${uid}@norisilva.github.io`,
    `DTSTAMP:${utc(created)}`,
    `DTSTART:${utc(start)}`,
    `DTEND:${utc(start + minutes * MINUTE)}`,
    `SUMMARY:${escaped(title)}`,
    `LOCATION:${escaped(place)}`,
    note && `DESCRIPTION:${escaped(note)}`,
    `ORGANIZER;CN=Nori Silva:mailto:${organizer}`,
    ...guests.map((email) => `ATTENDEE;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:mailto:${email}`),
    "SEQUENCE:0",
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .map((line) => `${folded(line)}\r\n`)
    .join("");
