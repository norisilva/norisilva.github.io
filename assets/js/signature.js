const ALGORITHM = "Ed25519";

export const fromBase64 = (text) => Uint8Array.from(atob(text), (character) => character.charCodeAt(0));

export async function isAuthentic({ record, signature }, key) {
  const publicKey = await crypto.subtle.importKey("jwk", { kty: "OKP", crv: ALGORITHM, x: key }, ALGORITHM, false, ["verify"]);
  return crypto.subtle.verify(ALGORITHM, publicKey, fromBase64(signature), new TextEncoder().encode(JSON.stringify(record)));
}
