const PASS_IN_ADDRESS = "#conversa=";
const PATIENCE_MS = 60_000;

export class Refusal extends Error {}

export const conversationService = (endpoint) => async (path, content) => {
  const response = await fetch(`${endpoint}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(content),
    signal: AbortSignal.timeout(PATIENCE_MS),
  }).catch(() => null);
  if (response?.status === 204) return null;
  const answer = await response?.json().catch(() => null);
  if (!response?.ok) throw new Refusal(answer?.reason ?? "failed");
  return answer;
};

export const receivedPass = () => (location.hash.startsWith(PASS_IN_ADDRESS) ? location.hash.slice(PASS_IN_ADDRESS.length) : null);

export const clearAddress = () => history.replaceState(null, "", location.pathname);
