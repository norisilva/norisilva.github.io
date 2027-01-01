const JAVA_WORDS = "abstract|boolean|case|catch|class|default|double|else|enum|extends|final|finally|for|if|implements|import|int|interface|long|new|null|package|private|protected|public|record|return|static|super|switch|this|throw|throws|true|false|try|void|while";
const SCRIPT_WORDS = "async|await|catch|class|const|default|else|export|false|for|from|function|if|import|let|new|null|of|return|throw|true|try|while";
const TYPE_WORDS = `${SCRIPT_WORDS}|abstract|as|boolean|declare|enum|extends|implements|interface|keyof|never|number|private|protected|public|readonly|string|type|typeof|undefined|unknown|void`;
const PYTHON_WORDS = "and|as|assert|async|await|break|class|continue|def|del|elif|else|except|False|finally|for|from|global|if|import|in|is|lambda|None|nonlocal|not|or|pass|raise|return|True|try|while|with|yield";
const GHERKIN_WORDS = "Funcionalidade|Cenário|Contexto|Esquema|Exemplos|Dado|Dada|Quando|Então|Mas|Feature|Scenario|Background|Examples|Given|When|Then|And|But|E";
const SHELL_WORDS = "case|do|done|elif|else|esac|exit|fi|for|function|if|in|set|then|while";

const DOUBLE = String.raw`"(?:[^"\\]|\\.)*"`;
const SINGLE = String.raw`'(?:[^'\\]|\\.)*'`;
const SLASHES = String.raw`^\s*(?:\/\*|\*).*|\/\/.*|\/\*.*?\*\/`;

const grammar = ({ comment, quote, mark = "(?!)", words }) => new RegExp(`(?<comment>${comment})|(?<quote>${quote})|(?<mark>${mark})|(?<keyword>(?<![\\w$.-])(?:${words})(?![\\w$-]))`, "g");

const LANGUAGES = Object.freeze({
  java: { name: "Java", pattern: grammar({ comment: SLASHES, quote: `${DOUBLE}|${SINGLE}`, mark: String.raw`@\w+`, words: JAVA_WORDS }) },
  js: { name: "JavaScript", pattern: grammar({ comment: SLASHES, quote: `${DOUBLE}|${SINGLE}`, words: SCRIPT_WORDS }) },
  sh: { name: "Shell", pattern: grammar({ comment: String.raw`(?<!\S)#.*`, quote: `${DOUBLE}|'[^']*'`, words: SHELL_WORDS }) },
  ts: { name: "TypeScript", pattern: grammar({ comment: SLASHES, quote: `${DOUBLE}|${SINGLE}`, words: TYPE_WORDS }) },
  py: { name: "Python", pattern: grammar({ comment: String.raw`#.*`, quote: `"""[^]*?"""|${DOUBLE}|${SINGLE}`, mark: String.raw`(?<=^\s*)@[\w.]+`, words: PYTHON_WORDS }), block: '"""' },
  feature: { name: "Gherkin", pattern: grammar({ comment: String.raw`^\s*#.*`, quote: DOUBLE, mark: String.raw`(?<!\S)@[\w-]+`, words: GHERKIN_WORDS }) },
  md: { name: "Markdown" },
});

const extensionOf = (path) => path.split(".").at(-1);

export const languageName = (path) => LANGUAGES[extensionOf(path)]?.name ?? extensionOf(path);

export function tokensOf(line, language) {
  const pattern = LANGUAGES[language]?.pattern;
  if (!pattern) return [["", line]];
  const tokens = [];
  let end = 0;
  for (const { 0: text, index, groups } of line.matchAll(pattern)) {
    const [kind] = Object.entries(groups).find(([, found]) => found !== undefined);
    tokens.push(["", line.slice(end, index)], [kind, text]);
    end = index + text.length;
  }
  return [...tokens, ["", line.slice(end)]].filter(([, text]) => text);
}

function element(tag, className, text = "") {
  const created = document.createElement(tag);
  created.className = className;
  created.textContent = text;
  return created;
}

export function quotedLines(lines, language) {
  const fence = LANGUAGES[language]?.block;
  let isInside = false;
  return lines.map((line) => {
    const wasInside = isInside;
    if (fence && line.split(fence).length % 2 === 0) isInside = !isInside;
    return wasInside || isInside || (fence !== undefined && line.trimStart().startsWith(fence));
  });
}

function paintLine(line, number, tokensIn) {
  const [indent] = line.match(/^\s*/);
  const row = element("div", "line");
  const count = element("span", "line-number", number);
  count.setAttribute("aria-hidden", "true");
  const code = element("code", "line-code");
  code.style.setProperty("--indent", indent.replaceAll("\t", "    ").length);
  code.append(element("span", "indent", indent));
  for (const [kind, text] of tokensIn(line.slice(indent.length))) code.append(kind ? element("span", `token-${kind}`, text) : text);
  row.append(count, code);
  return row;
}

export const linesOf = (text) => text.replace(/\r?\n$/, "").split(/\r?\n/);

export function paintLines(lines, path) {
  const language = extensionOf(path);
  const quoted = quotedLines(lines, language);
  return lines.map((line, index) => paintLine(line, index + 1, (text) => (quoted[index] ? [["comment", text]] : tokensOf(text, language))));
}
