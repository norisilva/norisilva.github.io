import { openPass, sealPass } from "../pass.js";

const KIND = "invite";
const LIFE_SECONDS = 12 * 60 * 60;
const COOKIE = "__Host-invite";
const SESSION = new RegExp(`(?:^|; )${COOKIE}=([\\w-]+)`);

const secretOf = ({ PASS_SECRET, INVITE_CODE }) => `${PASS_SECRET}/${INVITE_CODE}`;

const digestOf = async (text) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));

export async function isCode(typed, { INVITE_CODE }) {
  const [given, expected] = await Promise.all([typed, INVITE_CODE].map(digestOf));
  return given.reduce((difference, byte, index) => difference | (byte ^ expected[index]), 0) === 0;
}

export async function sessionCookie({ env, now }) {
  const pass = await sealPass({ kind: KIND, until: now + LIFE_SECONDS * 1000 }, secretOf(env));
  return `${COOKIE}=${pass}; Path=/; Max-Age=${LIFE_SECONDS}; HttpOnly; Secure; SameSite=Strict`;
}

export async function isInSession(request, { env, now }) {
  const pass = request.headers.get("Cookie")?.match(SESSION)?.[1];
  return Boolean(pass && (await openPass(pass, { kind: KIND, secret: secretOf(env), now })));
}
