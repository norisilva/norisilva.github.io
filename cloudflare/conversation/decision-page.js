import { html, toText } from "../../build/html.mjs";
import { ownerTitle, whenIs } from "./letters.js";

const HEADERS = Object.freeze({
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex",
});

const STYLE = "body{margin:0;min-height:100vh;display:grid;place-items:center;background:#05070d;color:#f3f6ff;font:18px/1.5 system-ui,sans-serif}main{max-width:30rem;padding:2rem 1.5rem}h1{font-size:1.7rem;line-height:1.2}button{margin:.4rem .6rem .4rem 0;padding:.9rem 1.7rem;border:2px solid #ffc867;border-radius:99px;background:none;color:#ffd98a;font:600 1.05rem system-ui,sans-serif}a{color:#ffd98a}table{width:100%;margin:1rem 0;border-collapse:collapse;font-size:1rem}td{padding:.5rem 0;border-top:1px solid #232a3d;overflow-wrap:anywhere}td+td{padding-left:1rem;color:#aab3cc;text-align:right;white-space:nowrap}label,fieldset{display:block;margin:0 0 1rem;padding:0;border:0}input:not([type=radio]),select,textarea{box-sizing:border-box;display:block;width:100%;margin-top:.3rem;padding:.75rem;border:1px solid #5b6580;border-radius:.6rem;background:#0d1322;color:inherit;color-scheme:dark;font:inherit}.option{display:inline-block;margin:.4rem 1.2rem 0 0}.hint{margin-top:-.6rem;color:#aab3cc;font-size:.9rem}[role=alert]{padding:.75rem 1rem;border:1px solid #ffc867;border-radius:.6rem}:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}button[value=accept]{background:#ffc867;color:#2b1d00}";

export const page = (title, body, status = 200) =>
  new Response(
    toText(html`<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><style>${STYLE}</style></head>
<body><main><h1>${title}</h1>${body}</main></body></html>`),
    { status, headers: HEADERS },
  );

export const questionPage = ({ request, start }) =>
  page(ownerTitle(request), html`<p>${whenIs(start, "pt")}</p><p>${request.message}</p><form method="post"><button name="choice" value="accept">Confirmar</button><button name="choice" value="decline">Recusar</button></form>`);

export const acceptedPage = () => page("Conversa confirmada", html`<p>O convite foi enviado pela agenda do Google.</p>`);

export const declinedPage = () => page("Pedido recusado", html`<p>O horário foi liberado e a pessoa foi avisada.</p>`);

export const unannouncedPage = ({ email }) => page("Pedido recusado", html`<p>O horário foi liberado, mas a pessoa não recebeu o aviso. Se quiser, escreva para ${email}.</p>`);

export const closedPage = () => page("Pedido encerrado", html`<p>Este pedido já foi respondido, saiu da agenda ou passou do horário.</p>`, 410);

export const failedPage = () => page("Não foi possível concluir", html`<p>A agenda não respondeu. Abra o link de novo em alguns minutos.</p>`, 502);
