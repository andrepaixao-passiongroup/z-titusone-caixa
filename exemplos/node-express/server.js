// Exemplo: o endpoint que emite a sessão de incorporação da Caixa Z·TitusOne (Node 18+ e Express).
// O token da conta (zt2_… com o scope embed:create) fica SÓ aqui, no servidor. O browser recebe um token curto (zte_…).
//   ZT_TOKEN=zt2_…  ZT_INSTANCIA=…  ORIGEM=https://crm.exemplo.pt  node server.js
import express from "express";

const API = process.env.ZT_API || "https://z.titusone.pt";
const TOKEN = process.env.ZT_TOKEN;            // credencial zt2_ com embed:create (nunca no browser, nunca no Git)
const INSTANCIA = process.env.ZT_INSTANCIA;    // id da instância (número) Z·TitusOne
const ORIGEM = process.env.ORIGEM || "http://localhost:3000"; // a origem exata do seu site
if (!TOKEN || !INSTANCIA) { console.error("Defina ZT_TOKEN e ZT_INSTANCIA."); process.exit(1); }

const app = express();
app.use(express.static("public")); // public/index.html com <script src="https://z.titusone.pt/caixa.js" data-sessao-url="/api/zt-sessao">

// 1) O SEU login: aqui fica só um exemplo. Troque pelo da sua aplicação (sessão, JWT…).
function utilizadorAutenticado(req) {
  return { id: "u-42", nome: "Ana Silva", papel: "agent" }; // ex.: req.session.user
}

// 2) A rota que a caixa chama (POST, com os cookies do seu site).
app.post("/api/zt-sessao", async (req, res) => {
  const u = utilizadorAutenticado(req);
  if (!u) return res.status(401).json({ error: "Entre primeiro." });
  const r = await fetch(`${API}/v2/embed-sessions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      instanceId: INSTANCIA,
      origins: [ORIGEM],
      agent: { id: u.id, name: u.nome, role: u.papel },          // viewer | agent | supervisor | admin
      scopes: ["messages:read", "messages:send", "messages:manage", "contacts:read", "media:read", "media:write", "crm:read", "crm:write", "events:read"],
      chatFilter: { assignee: u.papel === "agent" ? "me-or-unassigned" : "all" },
      ttlSeconds: 900,
    }),
  });
  const corpo = await r.json();
  if (!r.ok) return res.status(502).json({ error: "A Z·TitusOne recusou a sessão.", code: corpo.code });
  // Devolve só o que a caixa precisa (nunca o TOKEN da conta).
  res.set("Cache-Control", "no-store").json({ token: corpo.token, expiresAt: corpo.expiresAt, sessionId: corpo.sessionId, instanceId: corpo.instanceId, agent: corpo.agent });
});

app.listen(3000, () => console.log("Exemplo em http://localhost:3000"));
