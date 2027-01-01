export async function createKey() {
  const { privateKey } = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
  const { kty, crv, d, x } = await crypto.subtle.exportKey("jwk", privateKey);
  return { secret: JSON.stringify({ kty, crv, d, x }), key: x };
}
