# norisilva.github.io

Portfólio de Nori Silva em [norisilva.github.io](https://norisilva.github.io), em português e inglês.

As páginas são HTML estático, geradas por um script pequeno em Node, sem biblioteca. O conteúdo funciona sem JavaScript, que só acrescenta o feixe de luz, os fundos pintados (raios e relevo), a busca (Ctrl K), o menu de ergonomia e os controles do vídeo. Sem ele, o vídeo usa os controles do navegador.

## Onde mexer

| Pasta | O que tem |
| --- | --- |
| `content/` | todo o texto do site: `pt.mjs`, `en.mjs`, links, contato e um arquivo por projeto em `projects/` |
| `build/` | o gerador: `views/` monta o HTML e `drawings/` desenha os SVG |
| `assets/` | CSS, JavaScript, fonte, imagens e vídeo (uma versão por tema) servidos ao visitante |
| `cloudflare/whatsapp/` | serviço que confere o captcha antes de entregar o número do WhatsApp |
| `tests/` | conteúdo, idiomas, contraste, arquivos, peso e dados para buscadores |

`index.html`, `en/`, `projetos/` e `sitemap.xml` são gerados. Não edite esses arquivos à mão.

## Como trabalhar

Com Node 22 ou mais novo, sem instalar nada:

```
npm run build
npm test
npx html-validate index.html "en/**/*.html" "projetos/**/*.html"
python -m http.server
```

Os testes falham se as páginas geradas estiverem diferentes do conteúdo.

## Novo projeto ou nova entrega

1. Crie `content/projects/<nome>.mjs` no formato dos outros e inclua em `content/projects/index.mjs`. Para uma entrega nova, acrescente um item em `history`. O bloco `search` tem o título e a descrição que aparecem no Google e nas prévias de link.
2. Ponha a capa em `assets/img/projects/` com 640 e 1280 px de largura e a imagem de compartilhamento em `assets/img/share/`, com 1200 por 630 px.
3. Rode `npm run build` e `npm test`.

A seção "Times agênticos" do início foi desenhada para dois projetos (`area: "agents"`). Os demais usam `area: "products"`.

## Trocar o ícone

`assets/favicon.png` (192 px) e `assets/apple-touch-icon.png` (180 px, fundo sem cantos arredondados) são cópias de `assets/favicon.svg`. Ao mudar o SVG, exporte os dois de novo.

## Trocar o nome do motor de decisão

1. Mude o nome e o endereço em `content/engine.mjs`, e a frase que explica o nome em `content/projects/decision-engine.mjs`.
2. Ajuste a explicação em `tests/motor.test.mjs` e inclua o nome antigo em `FORMER_ENGINE_NAMES`, em `tests/conteudo.test.mjs`.
3. Renomeie a capa em `assets/img/projects/` para o endereço novo e refaça as imagens do motor em `assets/img/share/`, que mostram o nome.
4. Rode `npm run build`, apague as pastas do endereço antigo em `projetos/` e `en/projects/` e rode `npm test`.

## Contato por WhatsApp

O número nunca entra neste repositório. Ele fica como segredo na Cloudflare e só é entregue depois da verificação.

1. Na Cloudflare, crie um widget do Turnstile para `norisilva.github.io`. Ele dá uma chave pública e uma secreta.
2. Em `cloudflare/whatsapp`, rode `npx wrangler deploy`, `npx wrangler secret put TURNSTILE_SECRET` e `npx wrangler secret put WHATSAPP_NUMBER`.
3. Preencha `content/partnership.mjs` com a chave pública e o endereço do serviço.

Enquanto esse arquivo estiver vazio, o botão do WhatsApp não aparece.
