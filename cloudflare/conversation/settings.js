const SECRETS = Object.freeze(["TURNSTILE_SECRET", "WHATSAPP_NUMBER", "PASS_SECRET", "RESEND_KEY", "OWNER_EMAIL", "CALENDAR_URL", "CALENDAR_KEY"]);
const PHONE_DIGITS = /^\d{10,15}$/;

const isInVault = (secret) => typeof secret?.get === "function";

const readSecret = (secret) => (isInVault(secret) ? secret.get().catch(() => null) : secret);

const isAnswerKey = (key) => Object.values(key).every((answers) => Object.values(answers).every(Array.isArray));

function readSigningKey(text) {
  try {
    const key = JSON.parse(text);
    return key.d && key.x ? key : null;
  } catch {
    return null;
  }
}

function readAnswerKey(text) {
  try {
    const key = JSON.parse(text);
    return isAnswerKey(key) ? key : null;
  } catch {
    return null;
  }
}

async function readAccess({ ACCESS_ANSWERS, ACCESS_DB: database, READER_LIMITER: limiter, COPY_KEY }) {
  const answerKey = readAnswerKey(await readSecret(ACCESS_ANSWERS));
  if (!answerKey || !database || !limiter) return null;
  return { answerKey, database, limiter, signingKey: readSigningKey(await readSecret(COPY_KEY)) };
}

export async function readSettings(env) {
  const [access, INVITE_CODE, ...values] = await Promise.all([readAccess(env), readSecret(env.INVITE_CODE), ...SECRETS.map((name) => readSecret(env[name]))]);
  const settings = { ...env, ...Object.fromEntries(SECRETS.map((name, index) => [name, values[index]])), access, INVITE_CODE };
  return values.every(Boolean) && PHONE_DIGITS.test(settings.WHATSAPP_NUMBER) ? settings : null;
}
