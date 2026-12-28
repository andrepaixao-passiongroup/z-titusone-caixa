// Testes de interface da caixa LIGADA À API v2 (não demo), com respostas simuladas no próprio browser (page.route):
// verifica o que o lote H da API trouxe — nomes nos grupos e menções, reações no histórico, citação com autor,
// carrossel, sondagem, «Adiar» (snoozed), favoritas no servidor e verificar o número antes de abrir conversa.
// Servidor estático só em 127.0.0.1, desligado no fim. Uso: PW=/caminho/playwright-core/index.mjs node caixa-api.ui.mjs <pasta-com-caixa.js> <capturas>
import http from "node:http";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import assert from "node:assert/strict";

const PW = process.env.PW || "playwright-core";
const { chromium } = await import(PW);
const raiz = process.argv[2] || ".";
const capturas = process.argv[3] || "./capturas";
const API = "https://api.teste.invalid";
const PAGINA = `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><title>Caixa — API</title><style>html,body{margin:0;height:100%}</style></head>
<body><zt-caixa sessao-url="/sessao" api-url="${API}" instancia="I1" lang="pt-PT" style="height:100vh;display:block"></zt-caixa><script src="./caixa.js"></script></body></html>`;
const srv = http.createServer(async (req, res) => {
  const u = (req.url || "/").split("?")[0];
  if (u === "/" || u === "/pagina-api.html") { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return res.end(PAGINA); }
  if (u === "/sessao") { res.writeHead(200, { "content-type": "application/json" }); return res.end(JSON.stringify({ token: "zte_teste", expiresAt: new Date(Date.now() + 900_000).toISOString(), instanceId: "I1", agent: { id: "u1", name: "Ana", role: "supervisor" } })); }
  try { const b = await readFile(join(raiz, u.replace(/^\/+/, ""))); res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" }); res.end(b); } catch { res.writeHead(404); res.end("404"); }
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${srv.address().port}/pagina-api.html`;

const G = "120363000000000777@g.us", D = "351910000901";
const t = (s) => new Date(Date.now() - s * 1000).toISOString();
const conversas = () => [
  { id: G, jid: G, kind: "group", name: "Equipa Vendas", unread: 0, lastMessageAt: t(60), lastMessage: { id: "G4", type: "poll", preview: "Almoço?", fromMe: false, author: "351910000802", state: "received", timestamp: t(60) }, status: "open", revision: 1, labels: [], favorite: false, participantsCount: null },
  { id: D, jid: `${D}@s.whatsapp.net`, kind: "direct", name: "Cliente Favorito", unread: 1, lastMessageAt: t(120), lastMessage: { id: "D1", type: "text", preview: "Bom dia", fromMe: false, author: D, state: "received", timestamp: t(120) }, status: "open", revision: 2, labels: [], favorite: false },
];
const PART = [{ id: "351910000801", jid: "111111111111111@lid", phone: "351910000801", lid: "111111111111111@lid", name: "Maria Silva", admin: true, superAdmin: true }, { id: "222222222222222@lid", jid: "222222222222222@lid", phone: null, lid: "222222222222222@lid", name: "Zé Costa", admin: false }];
const MSGS_G = [
  { id: "G1", chatId: G, direction: "inbound", type: "text", content: { text: "Olá @222222222222222, já viste?" }, occurredAt: t(400), state: "received", author: { id: "351910000801", name: "Maria Silva" },
    mentions: [{ id: "222222222222222@lid", jid: "222222222222222@lid", name: "Zé Costa", tag: "222222222222222" }], reactions: [{ actorId: "351910000802", name: "Rui", emoji: "❤️", fromMe: false, at: t(390) }, { actorId: "me", name: null, emoji: "👍", fromMe: true, at: t(380) }] },
  { id: "R1", chatId: G, direction: "inbound", type: "reaction", content: { caption: "❤️" }, occurredAt: t(390), state: "received", author: { id: "351910000802", name: "Rui" }, reactions: [] },
  { id: "G2", chatId: G, direction: "inbound", type: "text", content: { text: "Vi sim, obrigado" }, occurredAt: t(300), state: "received", author: { id: "222222222222222@lid", name: "Zé Costa" },
    quoted: { id: "G1", fromMe: false, author: { id: "351910000801", name: "Maria Silva" }, type: "text", preview: "Olá @222222222222222, já viste?", available: true }, reactions: [] },
  { id: "G3", chatId: G, direction: "inbound", type: "interactive", content: { caption: "Imóveis" }, occurredAt: t(200), state: "received", author: { id: "351910000801", name: "Maria Silva" }, reactions: [],
    interactive: { kind: "carousel", body: "Imóveis", cards: [{ header: "T2 Gaia", body: "250 mil", buttons: [{ text: "Ver", type: "url", url: "https://exemplo.pt/1" }] }, { header: "T3 Porto", body: "400 mil" }] } },
  { id: "G4", chatId: G, direction: "inbound", type: "poll", content: { caption: "Almoço?" }, occurredAt: t(60), state: "received", author: { id: "222222222222222@lid", name: "Zé Costa" }, reactions: [],
    poll: { question: "Almoço?", options: [{ name: "Sim" }, { name: "Não" }], maxSelections: 1, multiple: false } },
].reverse();
const MSGS_D = [{ id: "D1", chatId: D, direction: "inbound", type: "audio", content: { caption: null }, occurredAt: t(120), state: "received", author: { id: D, name: "Cliente Favorito" }, reactions: [],
  media: { url: `${API}/m?sig=1`, contentUrl: `${API}/m?sig=1`, kind: "audio", mimeType: "audio/ogg; codecs=opus", seconds: 5, ptt: true, waveform: [10, 40, 90, 30] } }];

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const resultados = [], erros = [];
async function caso(nome, f) {
  try { await f(); resultados.push({ nome, ok: true }); console.log(`ok   ${nome}`); }
  catch (e) { resultados.push({ nome, ok: false }); console.log(`FALHA ${nome}: ${String(e?.message || e).slice(0, 500)}`); }
}
/** Página com a API simulada; `pedidos` guarda as escritas (método, caminho, corpo). */
async function nova() {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "pt-PT", timezoneId: "Europe/Lisbon" });
  const pedidos = [];
  await ctx.route(`${API}/**`, async (route) => {
    const r = route.request(), u = new URL(r.url()), cam = u.pathname.replace("/v2/instances/I1", ""), m = r.method();
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET, POST, PUT, PATCH, DELETE", "access-control-expose-headers": "Retry-After, Idempotent-Replayed" };
    if (m === "OPTIONS") return route.fulfill({ status: 204, headers: cors, body: "" });
    const ok = (corpo, status = 200) => route.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(corpo) });
    if (m !== "GET") pedidos.push({ m, cam, corpo: r.postData() ? JSON.parse(r.postData()) : null });
    if (cam === "/capabilities") return ok({ items: ["chats.favorite", "crm.snooze", "contacts.check", "chats.participants", "messages.dto_structured", "messages.reactions_inline", "crm.assignment", "crm.notes", "messages.polls", "messages.reaction"].map((id) => ({ id, supported: true, available: true })) });
    if (cam === "/health") return ok({ connected: true });
    if (cam === "/agents") return ok({ items: [{ id: "u1", name: "Ana", role: "supervisor" }, { id: "u2", name: "Rui", role: "agent" }] });
    if (cam === "/business/labels") return ok({ items: [] });
    if (cam === "/quick-replies") return ok({ items: [] });
    if (cam === "/chats" && m === "GET") { const q = u.searchParams.get("q"); return ok({ items: conversas().filter((c) => !q || c.id.includes(q) || (c.name ?? "").includes(q)), nextCursor: null }); }
    if (cam === `/chats/${encodeURIComponent(G)}` || cam === `/chats/${G}`) return ok({ ...conversas()[0], participants: PART, participantsCount: 2, participantsSource: "engine" });
    if (cam === `/chats/${encodeURIComponent(G)}/messages` || cam === `/chats/${G}/messages`) return ok({ items: MSGS_G, nextCursor: null });
    if (cam === `/chats/${D}/messages`) return ok({ items: MSGS_D, nextCursor: null });
    if (cam === "/messages/G4/poll") return ok({ messageId: "G4", question: "Almoço?", maxSelections: 1, options: [{ name: "Sim", votes: 3, voters: ["a", "b", "c"] }, { name: "Não", votes: 1, voters: ["d"] }], totalVoters: 4 });
    if (cam.endsWith("/notes")) return ok({ items: [] });
    if (cam === "/events/stream-ticket") return ok({ code: "NOT_FOUND" }, 404);
    if (cam === "/events") return ok({ items: [] });
    if (cam === `/chats/${D}` && m === "PATCH") return ok({ ...conversas()[1], favorite: true });
    if (cam === `/chats/${D}`) return ok(conversas()[1]);
    if (m === "GET" && /^\/chats\/[^/]+$/.test(cam)) return ok({ code: "NOT_FOUND" }, 404);
    if (cam.endsWith("/assignment") && m === "PATCH") { const b = JSON.parse(r.postData() || "{}"); return ok({ chatId: D, status: b.status, snoozeUntil: b.snoozeUntil ?? null, revision: 3 }); }
    if (cam === "/contacts/check") { const ph = JSON.parse(r.postData() || "{}").phones?.[0]; return ok({ results: [{ input: ph, phone: ph, valid: true, exists: ph !== "351910000000", chatId: ph !== "351910000000" ? ph : null, name: null }] }); }
    if (m !== "GET") return ok({}, 202);
    return ok({ items: [] });
  });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => erros.push(`pageerror: ${e.message}`));
  p.on("console", (msg) => { if (msg.type() === "error" && !/api\.teste\.invalid|ERR_NAME_NOT_RESOLVED|Failed to load resource/.test(msg.text())) erros.push(`console: ${msg.text()}`); });
  await p.goto(url);
  await p.locator("zt-caixa .linha").first().waitFor({ timeout: 8000 });
  return { ctx, p, pedidos };
}
const L = (p, s) => p.locator(`zt-caixa ${s}`);

await caso("grupo: autor com nome, menção com nome, reações do histórico, citação com autor, carrossel, sondagem com votos; reação solta escondida", async () => {
  const { ctx, p } = await nova();
  await L(p, `.linha[data-id="${G}"]`).click();
  await L(p, "#m-G1").waitFor();
  assert.ok(await L(p, '.autor:has-text("Maria Silva")').count() >= 1, "nome do autor do grupo");
  assert.match(await L(p, "#m-G1 .mencao").innerText(), /@Zé Costa/);
  const reac = await L(p, "#m-G1 .reacoes").innerText();
  assert.match(reac, /❤️/); assert.match(reac, /👍/);
  assert.match(await L(p, "#m-G2 .cit").innerText(), /Maria Silva/);
  await L(p, ".carrossel").waitFor(); assert.equal(await L(p, ".carrossel .cart").count(), 2);
  await L(p, '.sond .op:has-text("Sim") .n:has-text("3")').waitFor({ timeout: 5000 });
  assert.equal(await L(p, '.sistema:has-text("❤️")').count(), 0, "a linha da reação não aparece como mensagem");
  await L(p, '.cab-conv:has-text("Maria Silva")').waitFor({ timeout: 5000 });
  await p.screenshot({ path: `${capturas}/api-grupo.png` });
  await ctx.close();
});

await caso("favorita no servidor (PATCH favorite) e nota de voz da API (ptt → voz com onda)", async () => {
  const { ctx, p, pedidos } = await nova();
  const linha = L(p, `.lista li:has(.linha[data-id="${D}"])`);
  await linha.hover(); await linha.locator(".seta-linha").click();
  await L(p, '.menu [role=menuitem]:has-text("Adicionar aos favoritos")').click();
  await p.waitForTimeout(300);
  const pf = pedidos.find((x) => x.m === "PATCH" && x.cam === `/chats/${D}`);
  assert.ok(pf, JSON.stringify(pedidos)); assert.deepEqual(pf.corpo, { favorite: true });
  assert.equal(await p.evaluate(() => localStorage.getItem("zt-caixa:fav:I1")), null, "não fica no browser");
  await L(p, `.linha[data-id="${D}"]`).click();
  await L(p, ".voz").first().waitFor(); assert.equal(await L(p, ".voz .onda i").count(), 4);
  await ctx.close();
});

await caso("«Adiar até…» aparece e envia status snoozed com snoozeUntil", async () => {
  const { ctx, p, pedidos } = await nova();
  await L(p, `.linha[data-id="${D}"]`).click();
  await L(p, "[data-a=estado]").first().click();
  await L(p, '.menu [role^=menuitem]:has-text("Adiar até")').click();
  await L(p, '[role=dialog] input[data-q]').fill("2030-01-02T09:30");
  await L(p, '[role=dialog] button:has-text("Guardar")').click();
  await p.waitForTimeout(300);
  const pa = pedidos.find((x) => x.m === "PATCH" && x.cam.endsWith("/assignment"));
  assert.ok(pa, JSON.stringify(pedidos)); assert.equal(pa.corpo.status, "snoozed"); assert.match(pa.corpo.snoozeUntil, /^2030-01-02T/);
  assert.match(await L(p, ".bt-est").innerText(), /Adiada/);
  await p.screenshot({ path: `${capturas}/api-adiada.png` });
  await ctx.close();
});

await caso("nova conversa: verifica o número (POST /contacts/check) e recusa o que não tem WhatsApp", async () => {
  const { ctx, p, pedidos } = await nova();
  await L(p, "[data-a=nova]").click();
  await L(p, "input[data-num]").fill("351910000000");
  await L(p, '[data-form-num] button[type=submit]').click();
  await L(p, '[data-num-msg]:has-text("não está no WhatsApp")').waitFor();
  assert.ok(pedidos.some((x) => x.cam === "/contacts/check" && x.corpo.phones[0] === "351910000000"));
  await L(p, "input[data-num]").fill("351910000777");
  await L(p, '[data-form-num] button[type=submit]').click();
  await L(p, '.cab-conv .nm:has-text("+351 910 000 777")').waitFor();
  await ctx.close();
});

await browser.close();
srv.close();
const falhas = resultados.filter((r) => !r.ok);
console.log(JSON.stringify({ total: resultados.length, passaram: resultados.length - falhas.length, falharam: falhas.length, errosConsola: erros }, null, 1));
process.exit(falhas.length || erros.length ? 1 : 0);
