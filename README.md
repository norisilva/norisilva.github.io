# norisilva.github.io

Portfólio de Nori Silva em [norisilva.github.io](https://norisilva.github.io), em português e inglês.

As páginas são HTML estático, geradas por um script pequeno em Node, sem biblioteca. O conteúdo funciona sem JavaScript, que só acrescenta o feixe de luz, os fundos pintados (raios e relevo), o céu animado do topo, a busca (Ctrl K), o menu de ergonomia e os controles do vídeo. Sem ele, o vídeo usa os controles do navegador.

## Onde mexer

| Pasta | O que tem |
| --- | --- |
| `content/` | todo o texto do site: `pt.mjs`, `en.mjs`, links, contato e um arquivo por projeto em `projects/` |
| `build/` | o gerador: `views/` monta o HTML e `drawings/` desenha os SVG |
| `assets/` | CSS, JavaScript, fonte, imagens e vídeo (uma versão por tema) servidos ao visitante |
| `cloudflare/conversation/` | serviço da conversa guiada e do acesso ao fonte: confere captcha e e-mail, manda as cartas, fala com a agenda e entrega os arquivos do leitor |
| `google/calendar/` | script que roda na conta Google do dono: lê os horários ocupados e registra os pedidos |
| `tools/copies/` | comandos que conferem e enviam o pacote de cada projeto, criam a chave de assinatura e conferem um registro |
| `tools/selection/` | comando que confere e envia os arquivos escolhidos para o leitor |
| `tests/` | conteúdo, idiomas, contraste, arquivos, peso e dados para buscadores |

`index.html`, `en/`, `projetos/`, `acesso/`, `leitor/`, `copia/`, `curriculo/` e `sitemap.xml` são gerados. Não edite esses arquivos à mão.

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

A seção "Times agênticos" do início foi desenhada para dois projetos (`area: "agents"`, com `since` e `stage`) e termina no Norwright. As datas e os commits do cartão "O método é empírico" ficam em `content/evolution.mjs`, e os textos em `agents`, nos dois arquivos de texto. Os demais projetos usam `area: "products"`.

## O céu do topo

Constelações reais e homenagens a cientistas acendem na rede de raios do início. As cenas e a duração de cada uma ficam em `assets/js/sky-timeline.js`, os nomes em `hero.sky`, nos dois arquivos de texto, e as estrelas em `assets/js/sky-catalog.js`. O código é carregado depois da página, para quando o topo sai da tela e não roda com movimento reduzido.

As posições das estrelas e as linhas das constelações vêm do [d3-celestial](https://github.com/ofrohn/d3-celestial), de Olaf Frohn, com a licença em `licenses/d3-celestial.txt`.

## Trocar o ícone

`assets/favicon.png` (192 px) e `assets/apple-touch-icon.png` (180 px, fundo sem cantos arredondados) são cópias de `assets/favicon.svg`. Ao mudar o SVG, exporte os dois de novo.

## Trocar o nome do motor de decisão

1. Mude o nome e o endereço em `content/engine.mjs`, e a frase que explica o nome em `content/projects/decision-engine.mjs`.
2. Ajuste a explicação em `tests/motor.test.mjs` e inclua o nome antigo em `FORMER_ENGINE_NAMES`, em `tests/conteudo.test.mjs`.
3. Renomeie a capa em `assets/img/projects/` para o endereço novo e refaça as imagens do motor em `assets/img/share/`, que mostram o nome.
4. Rode `npm run build`, apague as pastas do endereço antigo em `projetos/` e `en/projects/` e rode `npm test`.

## Conversa guiada

A pessoa escolhe o assunto, escreve o pedido e confirma um e-mail de empresa ou universidade. Só depois aparecem o WhatsApp, os horários e o envio da mensagem. O horário entra na agenda como "A confirmar", e o convite só sai quando o dono confirma.

Nada é guardado em banco: o pedido viaja cifrado dentro do próprio link de confirmação, que vale por 4 horas. Nenhum horário é oferecido com menos de 4 horas de antecedência. Número, e-mail do dono e chaves são segredos na Cloudflare e nunca entram neste repositório.

1. **Captcha:** crie um widget do Turnstile para `norisilva.github.io` e preencha a chave pública em `content/partnership.mjs`.
2. **Agenda:** crie um projeto em script.google.com com os dois arquivos de `google/calendar`, defina a propriedade `KEY` e publique como app da Web.
3. **Cartas:** no Resend, verifique o domínio do remetente.
4. **Configuração:** em `cloudflare/conversation`, copie `wrangler.example.toml` para `wrangler.toml`, que fica fora do repositório, e preencha o remetente das cartas e o cofre de segredos da conta. O cofre guarda a chave do Resend e o e-mail do dono.
5. **Segredos do serviço:** use `npx wrangler secret put` para `TURNSTILE_SECRET`, `WHATSAPP_NUMBER`, `PASS_SECRET`, `CALENDAR_URL` e `CALENDAR_KEY`. O último é igual à propriedade `KEY`.
6. **Publicação:** primeiro o serviço, com `npx wrangler deploy`, e logo depois o site. Na ordem contrária, a página diz que mandou o e-mail e nada sai.

Os dias e as horas ficam em `cloudflare/conversation/schedule.js`, e os provedores de e-mail recusados, em `corporate-email.js`.

### Convite de reunião

O dono manda convites em `/invite`, no endereço do próprio serviço. A página não tem link no site. Ela pede um código, que fica no cofre, e abre uma sessão de 12 horas. Cada convidado recebe um e-mail com o arquivo `.ics`, e o dono recebe uma cópia. As respostas dos convidados vão para o e-mail do dono.

O link do Teams é colado no formulário. No WhatsApp, o convite leva o número do dono.

Para criar ou trocar o código, no Git Bash, em `cloudflare/conversation`: `node ../../tools/invite-code.mjs | npx wrangler secret put INVITE_CODE`. O código aparece na tela uma vez. Trocar o código encerra as sessões abertas. Sem o código no cofre, a página responde que não existe.

## Dar uma olhada no fonte

A pessoa escolhe um repositório em `/acesso/`, responde três perguntas, conta o motivo, passa pelo captcha e confirma o e-mail. Quem acerta duas das três perguntas lê na hora: recebe um link pessoal de 7 dias para `/leitor/`, na página e por e-mail. O dono recebe as respostas, o motivo e um link para ver o que foi aberto e encerrar. Quem quer usar o projeto de verdade não responde às perguntas: conta o plano de uso, aceita a licença e, se o dono liberar, recebe um link de 7 dias para `/copia/`, onde baixa a própria cópia. Repositório com `install` já tem instalação pública: mostra o comando e só oferece a leitura. As três páginas ficam fora do menu, da busca e do `sitemap.xml`.

O serviço não fala com o GitHub. O leitor mostra só os arquivos que o dono escolheu e enviou ao banco. Cada abertura fica registrada, e o dono pode encerrar o acesso pelo link que recebe a cada liberação. Quem teve o acesso encerrado não entra de novo com o mesmo e-mail enquanto o registro existir. Trinta dias depois do prazo, o link do registro vence e uma tarefa diária do serviço apaga do banco o nome, a empresa, o e-mail e as aberturas.

`assets/js/sense.js` confere se o texto, o nome e a empresa são legíveis, no navegador e no serviço. A regra barra tecla batida, repetição e palavra solta. Ela não julga se o motivo é bom nem se é verdade.

O leitor dificulta a cópia, mas não impede captura de tela, foto nem o repasse do link. Por isso a seleção nunca é o projeto inteiro.

Os textos ficam em `content/access.mjs`, e a apresentação e as perguntas de cada repositório, em `content/repositories/`, um arquivo por item. Nos itens de `pt.mjs` e `en.mjs` e nos projetos, `repository: "<item>"` mostra o link "Dar uma olhada no fonte", que abre `/acesso/#<item>`.

### Cópia registrada

Cada cópia tem número, pessoa, empresa, versão e a impressão SHA-256 do pacote. O serviço assina esses dados com Ed25519, e o navegador confere a assinatura e a impressão antes de entregar o arquivo, com `REGISTRO.json` (ou `RECORD.json`) dentro. A assinatura prova número, pessoa, versão e pacote de origem. A impressão é do pacote antes de o registro entrar, por isso não é igual à do arquivo baixado. A assinatura não impede que alguém apague o registro da própria cópia.

A tabela `copies` guarda nome, empresa e e-mail **sem prazo**: a tarefa diária não apaga o registro. Para apagar um a pedido da pessoa: `npx wrangler d1 execute parceria-acesso --remote --command "DELETE FROM copies WHERE number = <número>"`.

Para conferir um registro: `node tools/copies/check.mjs <REGISTRO.json> <chave pública>`.

### Preparar o serviço

Sem a chave `COPY_KEY` ou sem o pacote do projeto, só o caminho de uso responde que está indisponível. Sem o banco, o segredo `ACCESS_ANSWERS` ou o limitador `READER_LIMITER`, o acesso responde que está indisponível e a conversa guiada continua funcionando.

Se o `npx` não funcionar, troque `npx wrangler` por `node <pasta do wrangler>/bin/wrangler.js`. Em `cloudflare/conversation`:

1. **Banco:** `npx wrangler d1 create parceria-acesso`. Copie para o `wrangler.toml` os blocos `triggers`, `READER_LIMITER` e `ACCESS_DB` do exemplo, com o identificador que o comando mostrar. Sem o bloco `triggers`, nada é apagado.
2. **Tabelas:** `npx wrangler d1 execute parceria-acesso --remote --file access/schema.sql`.
3. **Respostas aceitas:** `npx wrangler secret put ACCESS_ANSWERS`, em uma linha de JSON: `{"<item>":{"<pergunta>":["<resposta>"]}}`. O JSON leva todos os itens de `content/repositories.mjs`. Item sem respostas ali recusa o pedido. Passa quem acerta duas das três perguntas. Para não digitar, guarde o texto em `tools/selection/answers.local.json`, que fica fora do repositório.
4. **Chave da assinatura:** no Git Bash, `node ../../tools/copies/key.mjs | npx wrangler secret put COPY_KEY`. A chave privada vai direto para o cofre, e a tela mostra só a pública. Guarde a pública: com ela se confere qualquer registro. Trocar a chave muda a assinatura das próximas cópias.
5. **Serviço:** `npx wrangler deploy`.
6. **Seleção e pacotes:** envie os arquivos do leitor e o pacote de cada item, como descrito abaixo.
7. **Site:** publique por último.

### Enviar os arquivos do leitor

O arquivo `tools/selection/selection.local.json` fica fora do repositório e diz o que vai para o leitor, na ordem de leitura:

```json
{
  "wrangler": "<pasta do wrangler>/bin/wrangler.js",
  "config": "<caminho do wrangler.toml>",
  "database": "parceria-acesso",
  "items": {
    "<item>": {
      "folder": "<pasta do repositório>",
      "files": [{ "path": "<arquivo>", "group": { "pt": "", "en": "" }, "note": { "pt": "", "en": "" } }]
    }
  }
}
```

```
node tools/selection/send.mjs <item>
node tools/selection/send.mjs <item> --send
```

O primeiro comando só confere e mostra a lista. O segundo envia e troca a seleção anterior inteira. O conteúdo vem do último commit da pasta. Nada é enviado se houver mudança pendente, arquivo fora do git, arquivo acima de 60 KB ou sinal de segredo, e-mail, telefone ou endereço interno. Nesse caso, aparecem só o arquivo e o tipo do problema.

### Enviar o pacote de um projeto

No mesmo `selection.local.json`, a lista `copies` diz de onde sai o pacote de cada item:

```json
{
  "copies": {
    "<item>": {
      "folder": "<pasta do repositório>",
      "leave": ["<arquivo ou pasta que fica de fora>"],
      "reviewed": { "<arquivo>": "<identificador mostrado pelo comando>" }
    }
  }
}
```

```
node tools/copies/send.mjs <item>
node tools/copies/send.mjs <item> --send
```

O pacote é o projeto inteiro no último commit, menos o que está em `leave`, e precisa ter `LICENSE` na raiz e até 8 MB. O comando confere todos os arquivos de texto com as mesmas regras do leitor e mostra só o arquivo, o identificador do conteúdo e o tipo do achado. Um achado conferido e aceito entra em `reviewed` com o identificador; se o arquivo mudar, ele volta a ser conferido. Arquivo de chave não entra nem assim. O conteúdo de arquivos binários não é conferido, e o comando lista quais são.
