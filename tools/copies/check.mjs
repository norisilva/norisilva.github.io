import { readFileSync } from "node:fs";
import { isAuthentic } from "../../assets/js/signature.js";

const [file, key] = process.argv.slice(2);

if (!file || !key) {
  console.error("Uso: node tools/copies/check.mjs <REGISTRO.json> <chave pública>");
  process.exitCode = 1;
} else {
  const isValid = await isAuthentic(JSON.parse(readFileSync(file, "utf8")), key).catch(() => false);
  console.log(isValid ? "A assinatura confere." : "A assinatura não confere.");
  process.exitCode = isValid ? 0 : 1;
}
