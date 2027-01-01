import { execFileSync } from "node:child_process";
import { REPOSITORIES } from "../../content/repositories.mjs";
import { findingsIn, isNeverSent } from "./inspection.mjs";

const LARGEST_FILE = 60_000;
const LANGUAGES = ["pt", "en"];

export class Problem extends Error {}

export const gitIn = (folder) => (...command) => execFileSync("git", ["--no-optional-locks", "-C", folder, ...command], { stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 });

const isWritten = (texts) => LANGUAGES.every((language) => typeof texts?.[language] === "string" && texts[language].trim());

function problemWith({ path, group, note }, tracked) {
  if (!tracked.has(path)) return "não está no git desta pasta";
  if (isNeverSent(path)) return "está na lista do que nunca entra";
  return isWritten(group) && isWritten(note) ? null : "falta grupo ou nota em português ou inglês";
}

function problemInside(bytes, { group, note }) {
  if (bytes.length > LARGEST_FILE) return "passa do tamanho aceito";
  if (bytes.includes(0)) return "não é texto";
  const findings = findingsIn([bytes.toString("utf8"), ...Object.values(group), ...Object.values(note)].join("\n"));
  return findings.length > 0 ? findings.join(", ") : null;
}

function refuse(problems) {
  const found = problems.filter(([, problem]) => problem);
  if (found.length > 0) throw new Problem(found.map(([path, problem]) => `${path}: ${problem}`).join("\n"));
}

export function readSelection(item, { folder, files }) {
  if (!Object.hasOwn(REPOSITORIES, item)) throw new Problem(`${item}: item desconhecido`);
  if (!files?.length) throw new Problem("Nenhum arquivo na lista.");
  const paths = files.map(({ path }) => path);
  refuse(paths.map((path, index) => [path, paths.indexOf(path) !== index && "repetido"]));

  const git = gitIn(folder);
  if (git("status", "--porcelain").length > 0) throw new Problem("A pasta tem mudança pendente. Faça o commit antes de enviar.");
  const tracked = new Set(git("ls-files", "-z").toString("utf8").split("\0").filter(Boolean));
  refuse(files.map((file) => [file.path, problemWith(file, tracked)]));

  const contents = files.map((file) => ({ file, bytes: git("show", `HEAD:./${file.path}`) }));
  refuse(contents.map(({ file, bytes }) => [file.path, problemInside(bytes, file)]));

  return {
    commit: git("log", "-1", "--format=%h, de %ad", "--date=format:%d/%m/%Y").toString("utf8").trim(),
    total: tracked.size,
    files: contents.map(({ file: { path, group, note }, bytes }) => ({ path, section: group, note, text: bytes.toString("utf8") })),
  };
}
