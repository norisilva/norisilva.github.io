import { randomBytes } from "node:crypto";

const LETTERS = "abcdefghijkmnpqrstuvwxyz23456789";
const LENGTH = 24;

if (process.stdout.isTTY) {
  console.error("Use com | npx wrangler secret put INVITE_CODE, como mostra o README.");
  process.exitCode = 1;
} else {
  const code = Array.from(randomBytes(LENGTH), (byte) => LETTERS[byte % LETTERS.length]).join("");
  process.stdout.write(code);
  console.error(`Seu código, para guardar no gerenciador de senhas: ${code}`);
}
