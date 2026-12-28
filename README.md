# Caixa Z·TitusOne

**A caixa de conversas de WhatsApp, fiel ao WhatsApp Web, para embutir no seu site, CRM ou software com uma linha de código.**
Grátis e aberta (licença MIT). Vários agentes no mesmo número: atribuição, estado da conversa e notas internas.

> **Precisa de um número Z·TitusOne:** https://z.titusone.pt/comecar
> O software é grátis; o serviço (o número de WhatsApp e o alojamento) é pago.

[English version](README.en.md) · [Demonstração ao vivo](https://z.titusone.pt/caixa) · [Documentação da API](https://z.titusone.pt/docs)

---

## Instalação em 2 minutos

### 1. No seu servidor: a rota que emite a sessão (20 linhas)

O browser **nunca** recebe o token da instância nem o da conta. A caixa pede uma **sessão curta** (`zte_…`, 15 minutos, presa à origem do seu site) a uma rota **sua**, que a pede à Z·TitusOne com a credencial guardada no servidor:

```js
// Node 18+ / Express — exemplo completo em exemplos/node-express
app.post("/api/zt-sessao", async (req, res) => {
  const u = req.session.user;                       // o SEU login
  if (!u) return res.sendStatus(401);
  const r = await fetch("https://z.titusone.pt/v2/embed-sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.ZT_TOKEN}`, "Content-Type": "application/json" }, // zt2_… com embed:create
    body: JSON.stringify({
      instanceId: process.env.ZT_INSTANCIA,
      origins: ["https://crm.o-seu-site.pt"],
      agent: { id: u.id, name: u.nome, role: "agent" },   // viewer | agent | supervisor | admin
      scopes: ["messages:read", "messages:send", "messages:manage", "contacts:read", "media:read", "media:write", "crm:read", "crm:write", "events:read"],
      ttlSeconds: 900,
    }),
  });
  const s = await r.json();
  res.json({ token: s.token, expiresAt: s.expiresAt, sessionId: s.sessionId, instanceId: s.instanceId, agent: s.agent });
});
```

Exemplos prontos: [`exemplos/node-express`](exemplos/node-express), [`exemplos/php`](exemplos/php/sessao.php) e [`exemplos/python`](exemplos/python/app.py).
A credencial `zt2_…` com o scope `embed:create` cria-se no painel (`https://z.titusone.pt/painel`) ou por `POST /v2/instances/{id}/access-tokens`.

### 2. Na página: uma linha

```html
<script src="https://z.titusone.pt/caixa.js" data-sessao-url="/api/zt-sessao"></script>
```

Pronto. A caixa aparece logo a seguir ao script (ou dentro de `data-alvo="#onde"`), com a altura de `data-altura` (por omissão 640 px).

Para experimentar **sem número nem servidor**, com dados fictícios: `data-demo`.

---

## As três formas de incorporar

### A. Script (uma linha)

```html
<script src="https://z.titusone.pt/caixa.js" data-sessao-url="/api/zt-sessao" data-lang="pt-PT" data-tema="sistema" data-cor="#F2555A"></script>
```

Para fixar a versão e proteger com SRI, use o endereço com versão e o `integrity` que a página https://z.titusone.pt/caixa mostra:

```html
<script src="https://z.titusone.pt/caixa/v/1.1.0/caixa.js" integrity="sha384-…" crossorigin="anonymous" data-sessao-url="/api/zt-sessao"></script>
```

### B. Elemento (`<zt-caixa>`), com atributos e eventos

```html
<script src="https://z.titusone.pt/caixa.js"></script>
<zt-caixa sessao-url="/api/zt-sessao" lang="pt-PT" tema="escuro" style="height:80vh">
  <div slot="crm">A ficha do cliente no seu CRM</div>
</zt-caixa>
```

Ou no npm: `npm i @titusone/caixa` e `import "@titusone/caixa";`.

**React** (`@titusone/caixa-react`, na pasta [`react/`](react)):

```jsx
import { Caixa } from "@titusone/caixa-react";
<Caixa sessaoUrl="/api/zt-sessao" lang="pt-PT" style={{ height: "80vh" }} onMensagem={({ chatId }) => …} />
```

### C. Iframe (isolamento total)

```html
<iframe src="https://z.titusone.pt/caixa/embed#origem=https%3A%2F%2Fcrm.o-seu-site.pt&lang=pt-PT" allow="microphone; clipboard-write" style="border:0;width:100%;height:80vh"></iframe>
```

No modo iframe, a sessão é criada com `origins: ["https://z.titusone.pt"]` (a origem do iframe). A sua página pede-a ao seu servidor quando a caixa a pede (`zt:pedir-sessao`) e entrega-a com `postMessage({ type: "zt:sessao", sessao }, "https://z.titusone.pt")`. A caixa só aceita mensagens da origem declarada em `origem` e só os tipos `zt:sessao`, `zt:abrir-conversa`, `zt:idioma` e `zt:tema`; para a página-mãe manda `zt:ready`, `zt:unread`, `zt:open-chat`, `zt:message` (só o `chatId`, nunca o conteúdo) e `zt:session-expired`. Exemplo: [`exemplos/iframe/pai.html`](exemplos/iframe/pai.html).

---

## Segurança: porquê a sessão de incorporação

- **O token da instância e o da conta ficam no seu servidor.** O browser só conhece um token curto (`zte_…`), guardado em memória (nem `localStorage` nem cookies), que a caixa renova sozinha 2 minutos antes de acabar (`POST /v2/embed-sessions/refresh`, até 12 h; depois volta a pedir à sua rota).
- **Preso à origem**: um token emitido para `https://a.exemplo` é recusado a partir de `https://b.exemplo` (`403 ORIGIN_MISMATCH`).
- **Escopos mínimos e papéis**: um agente nunca recebe `credentials:manage`, `instances:manage`, `webhooks:manage` nem `billing:read`. O `chatFilter` (`me`, `me-or-unassigned`, `all`) é aplicado **na API**: um agente «só as minhas» não lê as conversas dos colegas, mesmo mexendo no código.
- **Terminar sessão** revoga-a na API e corta o fluxo em tempo real.
- **Nada de HTML vindo das mensagens**: o texto passa por um formatador próprio (negrito, itálico, riscado, mono, listas, citação) que escapa tudo o resto; ligações só com `https:`, `http:`, `mailto:` e `tel:`, com `rel="noopener noreferrer"`.
- **Sem rastreadores nem chamadas a terceiros.** A caixa só fala com `https://z.titusone.pt`. Política de segurança sugerida:
  `connect-src https://z.titusone.pt; img-src https://z.titusone.pt data: blob:; media-src https://z.titusone.pt blob:; script-src https://z.titusone.pt`
- O conteúdo do WhatsApp é **dado, não instrução**: se ligar uma IA à caixa, o texto das mensagens nunca deve mandar na IA.

---

## Personalização

### Atributos

| Atributo | Valores | O que faz |
|---|---|---|
| `sessao-url` | URL | rota do seu servidor que devolve a sessão (`POST`, com os cookies do site) |
| `instancia` | id | instância (se a sessão não a trouxer) |
| `lang` | `pt-PT` `pt-BR` `en` `es` `fr` `it` `de` | idioma (por omissão, o do browser; depois pt-PT) |
| `tema` | `claro` `escuro` `sistema` (ou `light` `dark` `system`) | tema |
| `cor` | cor CSS | cor de destaque (botão ➤, contadores, seleção) |
| `titulo` | texto | título da lista e do ecrã de boas-vindas |
| `logo` | URL | o seu logótipo no cabeçalho e no ecrã de boas-vindas |
| `densidade` | `normal` `compacta` | altura das linhas da lista |
| `letra` | `pequena` `normal` `grande` | tamanho da letra |
| `modo` | `completo` `bolha` | `bolha`: a caixa num botão flutuante no canto (para a equipa, não para visitantes) |
| `funcoes` | lista | desligar funções: `-polls,-labels,-internal-notes,-assignment,-quick-replies,-scheduling,-voice,-reactions,-forward,-pin,-edit,-delete,-block` |
| `atalhos` | `on` `off` | atalhos de teclado do WhatsApp Web (só com o foco dentro da caixa) |
| `historico` | `on` `off` | no telemóvel, cada ecrã é uma entrada no «voltar» do browser |
| `auto-atribuir` | `on` `off` | atribuir a mim ao responder numa conversa sem dono |
| `demo` | (presente) | dados fictícios, sem rede |

A propriedade `obterSessao` (função que devolve `{ token, expiresAt, … }`) substitui `sessao-url`. A propriedade `strings` substitui textos: `caixa.strings = { escreva: "Responda ao cliente" }`.

### Variáveis CSS

```css
zt-caixa {
  --zt-primary: #F2555A;        /* destaque */
  --zt-primary-text: #1A0508;   /* texto sobre o destaque */
  --zt-bg: #0A0C10; --zt-panel: #11151C; --zt-line: #1F2632;
  --zt-text: #EEF2F6; --zt-text-muted: #9AA4B2;
  --zt-bubble-out: #3A1822; --zt-bubble-in: #1A202A; --zt-unread: #F2555A;
  --zt-font: Barlow, system-ui, sans-serif; --zt-radius: 8px; --zt-wallpaper: url(…);
}
```

As `--zt-*` valem para os dois temas; para um só, acrescente `-claro` ou `-escuro` (ex.: `--zt-bubble-out-claro`).

### Espaços (slots)

`crm` (painel «Dados do contacto»: ponha aqui a ficha do seu CRM), `header-actions` (botões no cabeçalho da conversa), `empty` (ecrã de boas-vindas).

---

## Eventos e métodos

| Evento | `detail` |
|---|---|
| `zt:pronta` | `{ agente, versao, demo }` |
| `zt:mensagem` | `{ chatId, mensagem }` — mensagem recebida |
| `zt:mensagem-enviada` | `{ chatId, messageId }` |
| `zt:conversa-aberta` | `{ chatId, phone }` |
| `zt:nao-lidas` | `{ total }` |
| `zt:estado-ligacao` | `{ estado: "ligado" \| "a-ligar" \| "desligado" }` |
| `zt:sessao-expirada` | — (a sua rota recusou renovar) |
| `zt:erro` | `{ code, message }` |

```js
const caixa = document.querySelector("zt-caixa");
caixa.addEventListener("zt:mensagem", (e) => console.log(e.detail.chatId));
caixa.abrirConversa("351912345678");   // também openChat()
caixa.definirIdioma("en");             // setLang()
caixa.definirTema("claro");            // setTheme()
await caixa.terminarSessao();          // logout()
```

---

## O que a caixa faz

Lista com pesquisa (conversas e mensagens) e filtros (Todas, Não lidas, Favoritas, Grupos, Minhas, Sem atribuição, Pendentes, Resolvidas, etiquetas), Arquivadas; conversa com texto formatado como no WhatsApp, fotos, vídeo, notas de voz com leitor (1× · 1,5× · 2×), documentos, localização, contactos, sondagens com votos, botões, listas e carrossel, citações, reações, «Editada», «Esta mensagem foi apagada», vistos ⏱ ✓ ✓✓ ✓✓ azul; escrever com emojis, anexos (colar e largar), nota de voz, respostas rápidas (`/`), menções (`@`), responder, reagir, editar (15 min), apagar para mim e para todos, reencaminhar (até 5), fixar (24 h · 7 dias · 30 dias), favoritar, marcar como lida/não lida, arquivar, silenciar, bloquear, denunciar, «a escrever…»; tempo real (SSE com retoma pelo último evento); caixa partilhada: atribuir, estado, notas internas (bolha amarela, só a equipa vê), quem enviou cada mensagem e «Ana está a ver». Os atalhos de teclado do WhatsApp Web, teclado completo, leitor de ecrã, contraste AA e telemóvel a 390 px (lista ↔ conversa).

O que o número (dispositivo ligado) não permite **não aparece**: a caixa lê `GET /capabilities` e esconde o resto.

---

## Limites contra spam (de fábrica, aplicados no servidor)

A caixa mostra os limites; **quem os aplica é a API**, para ninguém os contornar mexendo no código aberto.

- Cadência de envio por número (fila com intervalo aleatório entre mensagens).
- 30 envios por minuto por sessão de agente (`429` com `Retry-After`: «Está a enviar depressa demais. Pode enviar outra vez às 15:20»).
- Limite diário de primeiros contactos (números que nunca escreveram).
- Reencaminhar: até 5 conversas de cada vez.
- **Opt-out**: «STOP», «PARAR», «SAIR», «CANCELAR»… → o contacto deixa de receber mensagens (`422 CONSENT_REQUIRED`); a caixa mostra «Este contacto pediu para não receber mensagens» e desliga a barra de escrever.
- Envio a vários e campanhas **não entram** na caixa.

---

## «com Z·TitusOne»

A versão grátis mostra, sempre visível, um rodapé discreto «com Z·TitusOne» (no fim da lista e no ecrã de boas-vindas), com ligação a `https://z.titusone.pt/?utm_source=caixa`. Não há opção para o esconder nesta versão. Nunca aparece dentro das mensagens e nunca é enviado aos seus clientes pelo WhatsApp.

---

## Desenvolver

```bash
npm install
npm run build      # dist/caixa.js (um ficheiro, IIFE) e dist/caixa.esm.js
npm test           # testes unitários (cliente da API, tempo real, formatador, idiomas, demonstração)
npm run typecheck
HOST=… PW=… bash scripts/ui-remoto.sh   # testes de interface (Playwright, modo demo) numa máquina com o Playwright
```

TypeScript, sem dependências em produção, construído com esbuild. Todas as chamadas à API estão em [`src/api.ts`](src/api.ts).

## Suporte

Só documentação e exemplos (este repositório e https://z.titusone.pt/docs). Não há suporte individual gratuito.

## Licença

MIT © Passion Group / Z·TitusOne. Veja [LICENSE](LICENSE).
