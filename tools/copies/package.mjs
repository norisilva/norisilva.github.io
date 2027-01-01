import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { findingsIn, isKeyFile } from "../selection/inspection.mjs";
import { Problem, gitIn } from "../selection/selection.mjs";

const LARGEST_PACKAGE = 8_000_000;
const LINE_BREAK = 10;
const SUBMODULE = "160000";
const AS_COMMITTED = ["-c", "core.autocrlf=false", "-c", "core.eol=lf"];

const isBinary = (bytes) => bytes.includes(0);

function readContents(folder, blobs) {
  const output = execFileSync("git", ["-C", folder, "cat-file", "--batch"], { input: blobs.join("\n"), stdio: ["pipe", "pipe", "pipe"], maxBuffer: 512 * 1024 * 1024 });
  let start = 0;
  return blobs.map(() => {
    const body = output.indexOf(LINE_BREAK, start) + 1;
    const size = Number(output.toString("utf8", start, body).trim().split(" ").at(-1));
    start = body + size + 1;
    return output.subarray(body, body + size);
  });
}

function trackedFiles(git, selected) {
  return git("ls-files", "-s", "-z", ...selected).toString("utf8").split("\0").filter(Boolean).map((line) => {
    const [facts, path] = line.split("\t");
    const [mode, blob] = facts.split(" ");
    if (mode === SUBMODULE) throw new Problem(`${path}: submódulo, deixe de fora da cópia`);
    return { path, blob };
  });
}

function problemsIn(files, contents, reviewed) {
  return files.flatMap(({ path, blob }, index) => {
    if (isKeyFile(path)) return [`${path}: arquivo de chave, tire da cópia`];
    const bytes = contents[index];
    const findings = isBinary(bytes) || reviewed[path] === blob ? [] : findingsIn(bytes.toString("utf8"));
    return findings.length > 0 ? [`${path} (${blob}): ${findings.join(", ")}`] : [];
  });
}

export function readPackage(item, { folder, leave = [], reviewed = {} }) {
  const git = gitIn(folder);
  if (git("status", "--porcelain").length > 0) throw new Problem("A pasta tem mudança pendente. Faça o commit antes de enviar.");
  const selected = ["--", ".", ...leave.map((path) => `:(exclude)${path}`)];
  const files = trackedFiles(git, selected);
  if (!files.some(({ path }) => path === "LICENSE")) throw new Problem("Falta o arquivo LICENSE no projeto.");
  const contents = readContents(folder, files.map(({ blob }) => blob));
  const problems = problemsIn(files, contents, reviewed);
  if (problems.length > 0) throw new Problem(problems.join("\n"));

  const zip = git(...AS_COMMITTED, "archive", "--format=zip", `--prefix=${item}/`, "HEAD", ...selected);
  if (zip.length > LARGEST_PACKAGE) throw new Problem(`O pacote tem ${zip.length} bytes e passa do limite. Deixe mídia e instaladores de fora.`);
  return {
    version: git("describe", "--tags", "--always").toString("utf8").trim(),
    hash: createHash("sha256").update(zip).digest("hex"),
    files: files.length,
    unchecked: files.filter((_, index) => isBinary(contents[index])).map(({ path }) => path),
    zip,
  };
}
