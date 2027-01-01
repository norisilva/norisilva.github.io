import { SEND, readSettings, runCommand, settingsOf, upload } from "../selection/database.mjs";
import { readPackage } from "./package.mjs";
import { packageSql } from "./sql.mjs";

runCommand(([item, option]) => {
  const settings = readSettings();
  const content = readPackage(item, settingsOf(item, settings.copies));
  console.log(`${item}, versão ${content.version}: ${content.files} arquivos, ${Math.ceil(content.zip.length / 1000)} KB`);
  if (content.unchecked.length > 0) console.log(`\nBinários, sem conferência do conteúdo:\n${content.unchecked.join("\n")}`);
  if (option !== SEND) {
    console.log(`\nNada foi enviado. Para enviar, repita com ${SEND}.`);
    return;
  }
  upload(packageSql(item, content), settings);
  console.log("\nPacote enviado.");
});
