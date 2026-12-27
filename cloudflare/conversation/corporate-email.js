const PROVIDERS = [
  "126", "163", "10minutemail", "1secmail", "addy", "aim", "anonaddy", "aol", "brturbo", "daum", "disroot", "dispostable", "duck", "email", "emailondeck", "fastmail",
  "foxmail", "getnada", "globomail", "gmail", "gmx", "googlemail", "guerrillamail", "hanmail", "hotmail", "hushmail", "ibest", "icloud", "inbox", "laposte",
  "libero", "live", "maildrop", "mailfence", "mailinator", "mailnesia", "moakt", "mohmal", "mozmail", "msn", "naver", "outlook", "pm", "posteo", "proton", "protonmail",
  "qq", "rediffmail", "rocketmail", "sapo", "seznam", "sharklasers", "simplelogin", "superig", "t-online", "temp-mail", "tempmail", "terra",
  "throwawaymail", "trashmail", "tuta", "tutamail", "tutanota", "uol", "windowslive", "yahoo", "yandex", "ymail", "yopmail", "zipmail", "zoho", "zohomail",
];

const COMMON_NAMES = [
  "att.net", "bk.ru", "bol.com.br", "btinternet.com", "clix.pt", "comcast.net", "cox.net", "free.fr", "globo.com", "grr.la", "hey.com", "ig.com.br", "iol.pt", "list.ru",
  "mac.com", "mail.com", "mail.pt", "mail.ru", "me.com", "oi.com.br", "orange.fr", "pop.com.br", "privaterelay.appleid.com", "r7.com", "sbcglobal.net", "sfr.fr", "uai.com.br", "verizon.net",
  "virgilio.it", "wanadoo.fr", "web.de", "wp.pl",
];

const PROVIDER_DOMAIN = new RegExp(`^(?:${PROVIDERS.join("|")})\\.(?:[a-z]{2,4}|com?\\.[a-z]{2})$`);
const OTHER_DOMAINS = new Set(COMMON_NAMES);

export function isCorporate(email) {
  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  return !PROVIDER_DOMAIN.test(domain) && !OTHER_DOMAINS.has(domain);
}
