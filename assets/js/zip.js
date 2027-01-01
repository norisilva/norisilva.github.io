const LOCAL_ENTRY = 0x04034b50;
const CENTRAL_ENTRY = 0x02014b50;
const END = 0x06054b50;
const END_SIZE = 22;
const VERSION = 20;
const UTF8 = 0x800;
const FIRST_DAY = 0x21;
const POLYNOMIAL = 0xedb88320;

function checksum(bytes) {
  let value = ~0;
  for (const byte of bytes) {
    value ^= byte;
    for (let bit = 0; bit < 8; bit += 1) value = (value >>> 1) ^ (value & 1 ? POLYNOMIAL : 0);
  }
  return ~value >>> 0;
}

function record(...fields) {
  const view = new DataView(new ArrayBuffer(fields.reduce((total, [size]) => total + size, 0)));
  let at = 0;
  for (const [size, value] of fields) {
    if (size === 2) view.setUint16(at, value, true);
    else view.setUint32(at, value, true);
    at += size;
  }
  return new Uint8Array(view.buffer);
}

function joined(...parts) {
  const whole = new Uint8Array(parts.reduce((total, { length }) => total + length, 0));
  let at = 0;
  for (const part of parts) {
    whole.set(part, at);
    at += part.length;
  }
  return whole;
}

function findEnd(view) {
  for (let at = view.byteLength - END_SIZE; at >= 0; at -= 1) if (view.getUint32(at, true) === END) return at;
  throw new Error("pacote sem índice");
}

export function addFile(zip, path, content) {
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const end = findEnd(view);
  const count = view.getUint16(end + 10, true) + 1;
  const start = view.getUint32(end + 16, true);
  const index = zip.subarray(start, end);
  const name = new TextEncoder().encode(path);
  const facts = [[2, VERSION], [2, UTF8], [2, 0], [2, 0], [2, FIRST_DAY], [4, checksum(content)], [4, content.length], [4, content.length], [2, name.length], [2, 0]];
  const local = joined(record([4, LOCAL_ENTRY], ...facts), name, content);
  const central = joined(record([4, CENTRAL_ENTRY], [2, VERSION], ...facts, [2, 0], [2, 0], [2, 0], [4, 0], [4, start]), name);
  const closing = record([4, END], [2, 0], [2, 0], [2, count], [2, count], [4, index.length + central.length], [4, start + local.length], [2, 0]);
  return joined(zip.subarray(0, start), local, index, central, closing);
}
