export class Refusal extends Error {
  constructor(status, reason) {
    super(reason);
    this.status = status;
    this.reason = reason;
  }
}

export function unlessRefused(error, answer) {
  if (!(error instanceof Refusal)) throw error;
  return answer;
}

export const isDelivered = (letter) => letter.then(() => true).catch((error) => unlessRefused(error, false));

export async function spend(limiter, key, reason = "failed") {
  const { success } = await limiter.limit({ key });
  if (!success) throw new Refusal(429, reason);
}
