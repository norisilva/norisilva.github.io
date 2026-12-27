const CIPHER = "AES-GCM";
const NONCE_BYTES = 12;
const PASS = /^[\w-]+$/;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const toText = (bytes) => btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
const toBytes = (text) => Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (character) => character.charCodeAt(0));

async function keyFrom(secret) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(secret));
  return crypto.subtle.importKey("raw", digest, CIPHER, false, ["encrypt", "decrypt"]);
}

export async function sealPass(content, secret) {
  const iv = crypto.getRandomValues(new Uint8Array(NONCE_BYTES));
  const sealed = await crypto.subtle.encrypt({ name: CIPHER, iv }, await keyFrom(secret), encoder.encode(JSON.stringify(content)));
  return toText(new Uint8Array([...iv, ...new Uint8Array(sealed)]));
}

async function unseal(pass, secret) {
  const bytes = toBytes(pass);
  const content = await crypto.subtle.decrypt({ name: CIPHER, iv: bytes.slice(0, NONCE_BYTES) }, await keyFrom(secret), bytes.slice(NONCE_BYTES));
  return JSON.parse(decoder.decode(content));
}

export async function openPass(pass, { kind, secret, now }) {
  if (!PASS.test(pass)) return null;
  const content = await unseal(pass, secret).catch(() => null);
  return content?.kind === kind && now < content.until ? content : null;
}
