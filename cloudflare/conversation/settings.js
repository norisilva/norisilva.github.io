const SECRETS = Object.freeze(["TURNSTILE_SECRET", "WHATSAPP_NUMBER", "PASS_SECRET", "RESEND_KEY", "OWNER_EMAIL", "CALENDAR_URL", "CALENDAR_KEY"]);
const PHONE_DIGITS = /^\d{10,15}$/;

const isInVault = (secret) => typeof secret?.get === "function";

const readSecret = (secret) => (isInVault(secret) ? secret.get().catch(() => null) : secret);

export async function readSettings(env) {
  const values = await Promise.all(SECRETS.map((name) => readSecret(env[name])));
  const settings = { ...env, ...Object.fromEntries(SECRETS.map((name, index) => [name, values[index]])) };
  return values.every(Boolean) && PHONE_DIGITS.test(settings.WHATSAPP_NUMBER) ? settings : null;
}
