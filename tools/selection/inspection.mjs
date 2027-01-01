const SECRETS = [
  ["chave privada", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["chave AWS", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["token do GitHub", /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b/],
  ["chave Google", /\bAIza[0-9A-Za-z_-]{30,}\b/],
  ["token do Slack", /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/],
  ["chave de API", /\b(?:sk|re)[-_][A-Za-z0-9_-]{20,}\b/],
  ["JWT", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}/],
  ["valor cifrado do Jasypt", /ENC\([^)]{8,}\)/],
  ["senha ou segredo atribuído", /(?:pass(?:word|wd)?|senha|secret|segredo|token|api[_-]?key|client[_-]?secret|private[_-]?key|credential)\w*["']?\s*[:=]\s*["']?[^\s"'${}<>()]{6,}/i],
  ["credencial em URL", /[a-z][a-z0-9+.-]*:\/\/[^\s:@/]+:[^\s:@/]+@/i],
];

const PERSONAL = [
  ["e-mail", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ["CPF", /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/],
  ["CNPJ", /\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/],
  ["telefone", /(?:\+55\s?)?\(?\b\d{2}\)?[\s-]?9\d{4}[\s-]?\d{4}\b/],
  ["caminho com nome de usuário", /[A-Z]:\\Users\\[^\\\s"']+|\/(?:home|Users)\/[A-Za-z0-9._-]+/],
  ["IP privado", /\b(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/],
];

const NEVER_SENT = [
  /(?:^|\/)\.(?!gitkeep$)[^/]+/,
  /\.(?:xml|ya?ml|toml|json|properties|ini|cfg|conf|lock|gradle|kts|env|txt)$/i,
  /\.(?:bat|cmd|ps1|exe|msi|jar|war|zip|7z|png|jpe?g|gif|webp|svg|ico|pdf|pem|key|p12|pfx|jks|keystore)$/i,
  /(?:^|\/)(?:dockerfile|containerfile|makefile|jenkinsfile|procfile|mvnw|gradlew|licen[cs]e|copying|notice|id_\w+|credentials|secrets?)(?:\.[^/]*)?$/i,
  /(?:^|\/)(?:start|stop|run|up|install|setup|deploy|build|subir|parar|rodar|instalar|publicar)\.(?:sh|py|js|mjs)$/i,
];

const KEY_FILES = [
  /(?:^|\/)\.env(?!\.(?:example|sample|template)$)(?:\.[^/]*)?$/i,
  /\.(?:pem|key|p12|pfx|jks|keystore)$/i,
  /(?:^|\/)(?:id_(?:rsa|dsa|ecdsa|ed25519)|credentials|secrets?)(?:\.(?:json|ya?ml|toml|txt|env))?$/i,
];

export const isKeyFile = (path) => KEY_FILES.some((rule) => rule.test(path));

export const isNeverSent = (path) => NEVER_SENT.some((rule) => rule.test(path));

export const findingsIn = (text) => [...SECRETS, ...PERSONAL].filter(([, rule]) => rule.test(text)).map(([kind]) => kind);
