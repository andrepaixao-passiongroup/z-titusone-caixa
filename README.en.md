# Z·TitusOne Inbox

**A WhatsApp inbox that looks and behaves like WhatsApp Web, to embed in your website, CRM or software with one line of code.**
Free and open source (MIT). Several agents on the same number: assignment, conversation status and internal notes.

> **You need a Z·TitusOne number:** https://z.titusone.pt/comecar
> The software is free; the service (the WhatsApp number and hosting) is paid.

[Versão portuguesa](README.md) · [Live demo](https://z.titusone.pt/caixa) · [API docs](https://z.titusone.pt/docs)

---

## Install in 2 minutes

### 1. On your server: the route that issues the session (20 lines)

The browser **never** receives the instance token or the account token. The inbox asks **your** route for a **short-lived session** (`zte_…`, 15 minutes, bound to your site's origin); your route requests it from Z·TitusOne with the credential kept on the server:

```js
// Node 18+ / Express — full example in exemplos/node-express
app.post("/api/zt-sessao", async (req, res) => {
  const u = req.session.user;                       // YOUR login
  if (!u) return res.sendStatus(401);
  const r = await fetch("https://z.titusone.pt/v2/embed-sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.ZT_TOKEN}`, "Content-Type": "application/json" }, // zt2_… with embed:create
    body: JSON.stringify({
      instanceId: process.env.ZT_INSTANCIA,
      origins: ["https://crm.your-site.com"],
      agent: { id: u.id, name: u.name, role: "agent" },   // viewer | agent | supervisor | admin
      scopes: ["messages:read", "messages:send", "messages:manage", "contacts:read", "media:read", "media:write", "crm:read", "crm:write", "events:read"],
      ttlSeconds: 900,
    }),
  });
  const s = await r.json();
  res.json({ token: s.token, expiresAt: s.expiresAt, sessionId: s.sessionId, instanceId: s.instanceId, agent: s.agent });
});
```

Ready-made examples: [`exemplos/node-express`](exemplos/node-express), [`exemplos/php`](exemplos/php/sessao.php), [`exemplos/python`](exemplos/python/app.py).

### 2. On the page: one line

```html
<script src="https://z.titusone.pt/caixa.js" data-sessao-url="/api/zt-sessao"></script>
```

Done. To try it **without a number or a server**, with made-up data: `data-demo`.

---

## Three ways to embed

- **Script** (one line, above). For a pinned version with SRI: `https://z.titusone.pt/caixa/v/1.1.0/caixa.js` with the `integrity` hash shown on https://z.titusone.pt/caixa.
- **Element**: `<zt-caixa sessao-url="/api/zt-sessao" lang="en" tema="dark"></zt-caixa>` (npm: `@titusone/caixa`). **React**: `@titusone/caixa-react` → `<Caixa sessaoUrl="/api/zt-sessao" />`.
- **Iframe**: `<iframe src="https://z.titusone.pt/caixa/embed#origem=https%3A%2F%2Fcrm.your-site.com&lang=en">`. The session is created with `origins: ["https://z.titusone.pt"]`; your page hands it over with `postMessage({ type: "zt:sessao", sessao }, "https://z.titusone.pt")` when the inbox sends `zt:pedir-sessao`. Only messages from the declared origin and of known types are accepted. See [`exemplos/iframe/pai.html`](exemplos/iframe/pai.html).

## Security: why an embed session

- Instance and account tokens stay on your server; the browser holds a short-lived `zte_…` token **in memory only**, refreshed automatically 2 minutes before expiry (`POST /v2/embed-sessions/refresh`, up to 12 h, then back to your route).
- **Origin-bound**: a token issued for `https://a.example` is refused from `https://b.example` (`403 ORIGIN_MISMATCH`).
- **Minimal scopes and roles**; the `chatFilter` (`me`, `me-or-unassigned`, `all`) is enforced **by the API**, not just on screen.
- Logging out revokes the session and cuts the real-time stream.
- No HTML from messages: a dedicated formatter escapes everything; links only with `https:`, `http:`, `mailto:`, `tel:` and `rel="noopener noreferrer"`.
- No trackers and no third-party calls; it only talks to `https://z.titusone.pt`.

## Customisation

Attributes: `sessao-url`, `instancia`, `lang` (`pt-PT` `pt-BR` `en` `es` `fr` `it` `de`), `tema` (`light`/`dark`/`system` or `claro`/`escuro`/`sistema`), `cor`, `titulo`, `logo`, `densidade` (`normal`/`compacta`), `letra`, `modo` (`completo`/`bolha` floating button), `funcoes` (e.g. `-polls,-labels`), `atalhos` (`on`/`off`), `historico`, `auto-atribuir`, `demo`.
CSS variables: `--zt-primary`, `--zt-primary-text`, `--zt-bg`, `--zt-panel`, `--zt-line`, `--zt-text`, `--zt-text-muted`, `--zt-bubble-out`, `--zt-bubble-in`, `--zt-unread`, `--zt-font`, `--zt-radius`, `--zt-wallpaper` (add `-claro`/`-escuro` for a single theme).
Slots: `crm`, `header-actions`, `empty`.

## Events and methods

`zt:pronta`, `zt:mensagem`, `zt:mensagem-enviada`, `zt:conversa-aberta`, `zt:nao-lidas`, `zt:estado-ligacao`, `zt:sessao-expirada`, `zt:erro`.
Methods: `abrirConversa()` / `openChat()`, `definirIdioma()` / `setLang()`, `definirTema()` / `setTheme()`, `terminarSessao()` / `logout()`.

## Anti-spam limits (built in, enforced by the server)

Send cadence per number, 30 sends per minute per agent session (`429` + `Retry-After`), daily cap on first contacts, forward to at most 5 chats, opt-out keywords («STOP», «PARAR»…) block sending (`422 CONSENT_REQUIRED`). Bulk sending and campaigns are not part of the inbox.

## “with Z·TitusOne”

The free version always shows a discreet “with Z·TitusOne” footer (end of the chat list and welcome screen), linking to `https://z.titusone.pt/?utm_source=caixa`. There is no option to hide it in this version. It never appears inside messages and is never sent to your customers.

## Development

`npm install`, `npm run build`, `npm test`, `npm run typecheck`, `HOST=… PW=… bash scripts/ui-remoto.sh` (Playwright UI tests, demo mode). TypeScript, zero runtime dependencies, built with esbuild. All API calls live in [`src/api.ts`](src/api.ts).

## Support

Documentation and examples only (this repository and https://z.titusone.pt/docs). No free one-to-one support.

## License

MIT © Passion Group / Z·TitusOne. See [LICENSE](LICENSE).
