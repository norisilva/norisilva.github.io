import { openPass, sealPass } from "../pass.js";
import { Refusal } from "../refusal.js";

export const ticketLink = async ({ env, url }, path, content) => `${url.origin}${path}?ticket=${await sealPass(content, env.PASS_SECRET)}`;

export async function readPass(body, kind, { env, now }, reason) {
  const content = await openPass(body.pass, { kind, secret: env.PASS_SECRET, now });
  if (!content) throw new Refusal(410, reason);
  return content;
}
