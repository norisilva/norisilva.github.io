import { createKey } from "./signature.mjs";

if (process.stdout.isTTY) {
  console.error("Este comando entrega a chave privada. Use com | npx wrangler secret put COPY_KEY, como mostra o README.");
  process.exitCode = 1;
} else {
  const { secret, key } = await createKey();
  process.stdout.write(secret);
  console.error(`Chave pública, para guardar: ${key}`);
}
