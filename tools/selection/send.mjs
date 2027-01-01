import { SEND, readSettings, runCommand, settingsOf, upload } from "./database.mjs";
import { readSelection } from "./selection.mjs";
import { replaceItemSql } from "./sql.mjs";

function describe(item, { commit, files, total }) {
  console.log(`${item}, commit ${commit}`);
  console.log(`${files.length} de ${total} arquivos (${Math.round((files.length / total) * 100)}%)\n`);
  files.forEach(({ path, section }, index) => console.log(`${index + 1}. [${section.pt}] ${path}`));
}

runCommand(([item, option]) => {
  const settings = readSettings();
  const selection = readSelection(item, settingsOf(item, settings.items));
  describe(item, selection);
  if (option !== SEND) {
    console.log(`\nNada foi enviado. Para enviar, repita com ${SEND}.`);
    return;
  }
  upload(replaceItemSql(item, selection.files), settings);
  console.log("\nRecorte enviado.");
});
