import { openPass } from "../pass.js";
import { Refusal } from "../refusal.js";

export async function readPass(body, kind, { env, now }, reason) {
  const content = await openPass(body.pass, { kind, secret: env.PASS_SECRET, now });
  if (!content) throw new Refusal(410, reason);
  return content;
}
