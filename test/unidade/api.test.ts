import { test } from "node:test";
import assert from "node:assert/strict";
import { ApiZt, normalizarMensagem, normalizarConversa, normalizarSessao, lerRetryAfter, normalizarEstado } from "../../src/api.js";
import { ErroApi } from "../../src/tipos.js";

type Pedido = { url: string; init: RequestInit };
function falso(respostas: ((p: Pedido) => Response | Promise<Response>)[]) {
  const pedidos: Pedido[] = [];
  let i = 0;
  const f = (async (url: string, init: RequestInit = {}) => { const p = { url: String(url), init }; pedidos.push(p); const r = respostas[Math.min(i++, respostas.length - 1)]; return r(p); }) as unknown as typeof fetch;
  return { f, pedidos };
}
const json = (corpo: unknown, status = 200, cab: Record<string, string> = {}) => new Response(JSON.stringify(corpo), { status, headers: { "content-type": "application/json", ...cab } });
const sessao = (token = "zte_um") => json({ token, expiresAt: new Date(Date.now() + 900_000).toISOString(), instanceId: "inst1", agent: { id: "u1", name: "Ana", role: "agent" } });

test("pede a sessão ao servidor do site (com cookies) e usa o token só no cabeçalho", async () => {
  const { f, pedidos } = falso([() => sessao(), () => json({ items: [{ id: "351910000101", name: "Marta", unread: 2 }], nextCursor: null })]);
  const api = new ApiZt({ sessaoUrl: "/zt-sessao", fetch: f, apiUrl: "https://z.titusone.pt" });
  await api.iniciar();
  const p = await api.conversas({});
  assert.equal(pedidos[0].url, "/zt-sessao");
  assert.equal(pedidos[0].init.credentials, "include");
  assert.equal(pedidos[1].url, "https://z.titusone.pt/v2/instances/inst1/chats?limit=50");
  assert.equal((pedidos[1].init.headers as Record<string, string>).Authorization, "Bearer zte_um");
  assert.ok(!pedidos[1].url.includes("zte_"), "o token nunca vai no URL");
  assert.equal(p.items[0].name, "Marta");
  assert.equal(api.agente()?.name, "Ana");
  await api.terminar();
});

test("escritas levam Idempotency-Key; repetir usa a mesma chave", async () => {
  const { f, pedidos } = falso([() => sessao(), () => json({ id: "3EB0X", state: "queued" }, 202)]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f });
  const r = await api.enviar({ to: "351910000101", type: "text", text: "Olá" }, "chave-1");
  assert.equal(r.id, "3EB0X");
  const cab = pedidos[1].init.headers as Record<string, string>;
  assert.equal(cab["Idempotency-Key"], "chave-1");
  assert.equal(pedidos[1].init.method, "POST");
  assert.deepEqual(JSON.parse(String(pedidos[1].init.body)), { to: "351910000101", type: "text", text: "Olá" });
  await api.terminar();
});

test("401 → renova a sessão uma vez e repete", async () => {
  const { f, pedidos } = falso([() => sessao("zte_a"), () => json({ code: "UNAUTHORIZED" }, 401), () => sessao("zte_b"), () => json({ items: [] })]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f });
  await api.conversas({});
  assert.equal(pedidos.length, 4);
  assert.equal((pedidos[3].init.headers as Record<string, string>).Authorization, "Bearer zte_b");
  await api.terminar();
});

test("429 traz o Retry-After e o código", async () => {
  const { f } = falso([() => sessao(), () => json({ code: "RATE_LIMITED", detail: "Devagar" }, 429, { "retry-after": "120" })]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f });
  await assert.rejects(api.enviar({ to: "1", type: "text", text: "x" }, "k"), (e: ErroApi) => e.status === 429 && e.code === "RATE_LIMITED" && !!e.retryAfter && e.retryAfter.getTime() > Date.now() + 100_000);
  await api.terminar();
});

test("403 OPTED_OUT chega com o código certo", async () => {
  const { f } = falso([() => sessao(), () => json({ code: "OPTED_OUT", title: "Opt-out" }, 403)]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f });
  await assert.rejects(api.enviar({ to: "1", type: "text", text: "x" }, "k"), (e: ErroApi) => e.code === "OPTED_OUT");
  await api.terminar();
});

test("servidor do site recusa a sessão", async () => {
  const { f } = falso([() => new Response("não", { status: 403 })]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f });
  await assert.rejects(api.iniciar(), (e: ErroApi) => e.code === "SESSION_REFUSED");
});

test("normaliza a mensagem da API v2 atual", () => {
  const m = normalizarMensagem({ id: "A1", chatId: "351910000101", direction: "outbound", type: "text", content: { text: "Olá" }, occurredAt: "2026-12-27T13:00:00.000Z", state: "delivered", starred: true });
  assert.equal(m.fromMe, true); assert.equal(m.text, "Olá"); assert.equal(m.status, "entregue"); assert.equal(m.starred, true); assert.equal(m.timestamp, "2026-12-27T13:00:00.000Z");
  const r = normalizarMensagem({ id: "A2", chatId: "x", direction: "inbound", type: "ptt", content: { caption: null }, state: "received" });
  assert.equal(r.type, "voice"); assert.equal(r.fromMe, false); assert.equal(r.status, "recebida");
});

test("normaliza a mensagem no formato da especificação", () => {
  const m = normalizarMensagem({ id: "B", chatId: "g@g.us", fromMe: false, author: { id: "351", name: "Rui" }, type: "image", text: "legenda", media: { mime: "image/jpeg", width: 10, height: 10, thumbnail: "AAA" }, quoted: { id: "Q", preview: "antes" }, reactions: [{ emoji: "👍", by: "me", fromMe: true }], status: "read", edited: true, agentId: "u1", timestamp: "2026-12-27T10:00:00Z" });
  assert.equal(m.author?.name, "Rui"); assert.equal(m.media?.thumbnail, "data:image/jpeg;base64,AAA"); assert.equal(m.quoted?.id, "Q"); assert.equal(m.reactions.length, 1); assert.equal(m.status, "lida"); assert.equal(m.edited, true); assert.equal(m.agent?.id, "u1");
});

test("normaliza a conversa", () => {
  const c = normalizarConversa({ id: "120@g.us", jid: "120@g.us", kind: "group", name: "Equipa", unread: 3, archived: false, pinned: true, mutedUntil: null, assignee: { id: "u1", name: "Ana" }, status: "pending", labels: [{ id: "l1" }] });
  assert.equal(c.kind, "group"); assert.equal(c.unread, 3); assert.equal(c.pinned, true); assert.equal(c.assignee?.name, "Ana"); assert.equal(c.status, "pending"); assert.deepEqual(c.labels, ["l1"]);
  assert.equal(normalizarConversa({ id: "351910000101", mutedUntil: -1 }).mutedUntil, -1);
});

test("sessão: aceita token+expiresIn e recusa sem token", () => {
  const s = normalizarSessao({ token: "zte_x", expiresIn: 900 });
  assert.ok(Date.parse(s.expiresAt!) > Date.now() + 800_000);
  assert.throws(() => normalizarSessao({}));
});

test("estados e Retry-After", () => {
  assert.equal(normalizarEstado("READ"), "lida"); assert.equal(normalizarEstado("played"), "ouvida"); assert.equal(normalizarEstado("queued"), "pendente");
  assert.equal(lerRetryAfter("10", 0)!.getTime(), 10_000);
  assert.equal(lerRetryAfter(null), null);
});

test("capacidades: o que não existe vem com «!»", async () => {
  const { f } = falso([() => sessao(), () => json({ items: [{ name: "polls", supported: false }, { name: "reactions", supported: true, available: true }] })]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f });
  const c = await api.capacidades();
  assert.ok(c.has("!polls")); assert.ok(c.has("reactions"));
  await api.terminar();
});

test("contrato: PATCH /chats com os nomes da API (muteUntil, unread) e favorita fica no browser", async () => {
  const { f, pedidos } = falso([() => sessao(), () => json({}), () => json({})]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f });
  await api.alterarConversa("351910000101", { mutedUntil: -1, markedUnread: true, pinned: true });
  assert.deepEqual(JSON.parse(String(pedidos[1].init.body)), { pinned: true, muteUntil: "forever", unread: true });
  await api.alterarConversa("351910000101", { starred: true });
  assert.equal(pedidos.length, 2, "favorita não vai à API");
  await api.terminar();
});

test("contrato: atribuição e estado por PATCH /chats/{id}/assignment com a revisão", async () => {
  const { f, pedidos } = falso([() => sessao(), () => json({}), () => json({})]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f });
  await api.atribuir("351910000101", "u-42", 3);
  assert.match(pedidos[1].url, /\/chats\/351910000101\/assignment$/);
  assert.equal(pedidos[1].init.method, "PATCH");
  assert.deepEqual(JSON.parse(String(pedidos[1].init.body)), { assignee: "u-42", revision: 3 });
  await api.mudarEstado("351910000101", "resolved", null, 4);
  assert.deepEqual(JSON.parse(String(pedidos[2].init.body)), { status: "resolved", revision: 4 });
  await assert.rejects(api.mudarEstado("x", "snoozed"), (e: ErroApi) => e.code === "VALIDATION_ERROR", "adiar precisa da data");
  await api.terminar();
});

test("contrato: notas em /chats/{id}/notes e autor «embed:<sessão>:<agente>»", async () => {
  const { f, pedidos } = falso([() => sessao(), () => json({ items: [{ id: "n1", text: "Ligar amanhã", author: "embed:emb_1:u-42", createdAt: "2026-12-27T10:00:00Z" }] })]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f });
  const n = await api.notas("351910000101");
  assert.match(pedidos[1].url, /\/chats\/351910000101\/notes\?limit=100$/);
  assert.equal(n[0].author.id, "u-42"); assert.equal(n[0].text, "Ligar amanhã");
  await api.terminar();
});

test("contrato: corpo de envio de contacto, sondagem e localização", async () => {
  const { f, pedidos } = falso([() => sessao(), () => json({ id: "1", state: "queued" }, 202), () => json({ id: "2", state: "queued" }, 202), () => json({ id: "3", state: "queued" }, 202)]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f });
  await api.enviar({ to: "1", type: "contact", contacts: [{ name: "Rui", phone: "351910000201" }] }, "a");
  assert.deepEqual(JSON.parse(String(pedidos[1].init.body)), { to: "1", type: "contact", contact: { name: "Rui", phone: "351910000201" } });
  await api.enviar({ to: "1", type: "poll", poll: { name: "Sexta?", options: ["Sim", "Não"], multiple: false } }, "b");
  assert.deepEqual(JSON.parse(String(pedidos[2].init.body)).poll, { question: "Sexta?", options: ["Sim", "Não"], maxSelections: 1 });
  await api.enviar({ to: "1", type: "location", location: { latitude: 41.1, longitude: -8.6, name: "Loja" } }, "c");
  const c = JSON.parse(String(pedidos[3].init.body)); assert.equal(c.latitude, 41.1); assert.equal(c.name, "Loja");
  await api.terminar();
});

test("contrato: DTO com responsável por id, revisão, apagada e media", () => {
  const c = normalizarConversa({ id: "351912345678", kind: "direct", assignee: "u-42", revision: 3, mutedUntil: null, lastMessage: { id: "3EB0", type: "text", preview: "Olá", fromMe: false, author: "351912345678", state: "received", timestamp: "2026-12-27T10:00:00Z" } });
  assert.equal(c.assignee?.id, "u-42"); assert.equal(c.version, 3); assert.equal(c.lastMessage?.preview, "Olá"); assert.equal(c.lastMessage?.author?.id, "351912345678");
  const m = normalizarMensagem({ id: "X", chatId: "1", direction: "inbound", type: "revoked", deleted: { for: "everyone", at: "…" }, content: { text: null, placeholder: "Mensagem apagada" } });
  assert.equal(m.deleted, true);
  const v = normalizarMensagem({ id: "Y", chatId: "1", direction: "inbound", type: "voice", media: { url: "https://z/m?sig=1", mimeType: "audio/ogg", seconds: 7, viewOnce: false }, agentId: "u-1", agentName: "Ana" });
  assert.equal(v.media?.url, "https://z/m?sig=1"); assert.equal(v.media?.mime, "audio/ogg"); assert.equal(v.media?.seconds, 7); assert.equal(v.agent?.name, "Ana");
});

test("contrato: renova na API (POST /v2/embed-sessions/refresh) antes de voltar ao site", async () => {
  const { f, pedidos } = falso([() => sessao("zte_1"), () => json({ token: "zte_2", expiresAt: new Date(Date.now() + 900_000).toISOString(), sessionId: "emb_1" }), () => json({ items: [] })]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f, apiUrl: "https://z.titusone.pt" });
  await api.iniciar();
  await api.renovarSessao();
  assert.equal(pedidos[1].url, "https://z.titusone.pt/v2/embed-sessions/refresh");
  assert.equal((pedidos[1].init.headers as Record<string, string>).Authorization, "Bearer zte_1");
  await api.conversas({});
  assert.equal((pedidos[2].init.headers as Record<string, string>).Authorization, "Bearer zte_2");
  await api.terminar();
});

test("contrato: sondagem de GET /messages/{id}/poll", async () => {
  const { f } = falso([() => sessao(), () => json({ messageId: "P", question: "Almoço?", maxSelections: 1, options: [{ name: "Sim", votes: 2, voters: ["351", "me"] }, { name: "Não", votes: 0, voters: [] }], totalVoters: 2 })]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f });
  const p = await api.sondagem("P");
  assert.equal(p.name, "Almoço?"); assert.equal(p.multiple, false); assert.equal(p.options[0].mine, true); assert.equal(p.options[0].votes, 2);
  await api.terminar();
});

test("contrato (lote H): «Adiar» = status snoozed com snoozeUntil; favorita vai ao servidor quando há chats.favorite", async () => {
  const { f, pedidos } = falso([() => sessao(), () => json({}), () => json({ items: [{ id: "chats.favorite", supported: true, available: true }, { id: "crm.snooze", supported: true, available: true }] }), () => json({})]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f });
  await api.mudarEstado("351910000101", "snoozed", "2026-12-29T09:00:00.000Z", 5);
  assert.deepEqual(JSON.parse(String(pedidos[1].init.body)), { status: "snoozed", snoozeUntil: "2026-12-29T09:00:00.000Z", revision: 5 });
  const caps = await api.capacidades();
  assert.ok(caps.has("chats.favorite") && caps.has("crm.snooze")); assert.equal(api.favoritasNoServidor, true);
  await api.alterarConversa("351910000101", { starred: true });
  assert.match(pedidos[3].url, /\/chats\/351910000101$/); assert.deepEqual(JSON.parse(String(pedidos[3].init.body)), { favorite: true });
  await api.terminar();
});

test("contrato (lote H): verificar número antes de abrir (POST /contacts/check) — existe, não existe, inválido, desligado", async () => {
  const { f, pedidos } = falso([() => sessao(),
    () => json({ results: [{ input: "912345678", phone: "351912345678", valid: true, exists: true, chatId: "351912345678", name: "Rui" }] }),
    () => json({ results: [{ input: "351910000000", valid: true, exists: false, chatId: null }] }),
    () => json({ results: [{ input: "12", valid: false, exists: false }] }),
    () => json({ code: "INSTANCE_NOT_CONNECTED" }, 409)]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f });
  assert.deepEqual(await api.resolverNumero("+351 912 345 678"), { exists: true, chatId: "351912345678", name: "Rui" });
  assert.deepEqual(JSON.parse(String(pedidos[1].init.body)), { phones: ["351912345678"] }); assert.match(pedidos[1].url, /\/contacts\/check$/);
  assert.equal((await api.resolverNumero("351910000000")).exists, false);
  assert.equal((await api.resolverNumero("12")).exists, false);
  assert.equal((await api.resolverNumero("351910000001")).exists, true, "desligado: deixa abrir (o envio diz porquê)");
  await api.terminar();
});

test("contrato (lote H): DTO estruturado — autor, citação, menções, reações, interativas, sondagem, contactos, nota de voz", () => {
  const m = normalizarMensagem({ id: "G2", chatId: "120@g.us", direction: "inbound", type: "text", content: { text: "Olá @222222222222222" },
    author: { id: "351910000801", name: "Maria" },
    quoted: { id: "G1", fromMe: false, author: { id: "222222222222222@lid", name: null }, type: "voice", preview: null, available: true },
    mentions: [{ id: "222222222222222@lid", jid: "222222222222222@lid", name: "Zé", tag: "222222222222222" }],
    reactions: [{ actorId: "me", name: null, emoji: "👍", fromMe: true, at: "…" }, { actorId: "351910000802", name: "Rui", emoji: "❤️", fromMe: false, at: "…" }] });
  assert.deepEqual(m.author, { id: "351910000801", name: "Maria" });
  assert.equal(m.quoted?.author, undefined, "LID sem nome não se mostra como número"); assert.equal(m.quoted?.type, "voice");
  assert.deepEqual(m.mentions, [{ id: "222222222222222@lid", name: "Zé", tag: "222222222222222" }]);
  assert.deepEqual(m.reactions.map((r) => [r.emoji, r.by, r.byName, r.fromMe]), [["👍", "me", undefined, true], ["❤️", "351910000802", "Rui", false]]);
  const q2 = normalizarMensagem({ id: "x", quoted: { id: "q", author: { id: "351910000802", name: null } } });
  assert.equal(q2.quoted?.author, "+351910000802");
  const car = normalizarMensagem({ id: "C", direction: "inbound", type: "interactive", interactive: { kind: "carousel", body: "Imóveis", cards: [{ header: "T2", body: "250 mil", thumbnail: "data:image/jpeg;base64,AA", buttons: [{ text: "Ver", type: "url", url: "https://x" }] }] } });
  assert.deepEqual(car.interactive?.cards?.[0], { header: "T2", image: "data:image/jpeg;base64,AA", body: "250 mil", buttons: [{ id: undefined, text: "Ver", type: "url", url: "https://x" }] });
  const nf = normalizarMensagem({ id: "N", type: "interactive", interactive: { kind: "native_flow", body: "Escolha", buttons: [{ id: "s1", text: "Sim", type: "reply" }, { text: "Copiar", type: "copy" }], list: { button: "Ver", sections: [{ title: "A", rows: [{ id: "r", title: "Um" }] }] } } });
  assert.equal(nf.interactive?.buttons?.length, 2); assert.equal(nf.interactive?.list?.sections[0].rows[0].title, "Um");
  const rp = normalizarMensagem({ id: "R", type: "button_reply", content: { caption: null, text: "Sim, envia" }, interactive: { kind: "reply", selected: { id: "s", text: "Sim, envia" } } });
  assert.equal(rp.type, "button_reply"); assert.equal(rp.text, "Sim, envia"); assert.equal(rp.interactive, null);
  const po = normalizarMensagem({ id: "P", type: "poll", poll: { question: "Almoço?", options: [{ name: "Sim" }, { name: "Não" }], maxSelections: 1, multiple: false } });
  assert.deepEqual(po.poll, { name: "Almoço?", options: [{ name: "Sim", votes: 0, voters: [], mine: false }, { name: "Não", votes: 0, voters: [], mine: false }], multiple: false, total: undefined, parcial: true });
  const ct = normalizarMensagem({ id: "K", type: "contact", contacts: [{ name: "Ana", phone: "351912345678", phones: [{ number: "+351 912 345 678", waId: "351912345678" }], org: "Passion" }, { name: "Zé", phones: [] }] });
  assert.deepEqual(ct.contacts, [{ name: "Ana", phone: "351912345678", org: "Passion" }, { name: "Zé", phone: undefined, org: undefined }]);
  const vz = normalizarMensagem({ id: "V", type: "audio", media: { contentUrl: "https://z/m?sig=2", mimeType: "audio/ogg", ptt: true, waveform: [10, 90], seconds: 4 } });
  assert.equal(vz.type, "voice"); assert.equal(vz.media?.url, "https://z/m?sig=2"); assert.deepEqual(vz.media?.waveform, [10, 90]);
  const ev = normalizarMensagem({ id: "E", type: "event", content: { caption: null }, event: { name: "Jantar", canceled: false } });
  assert.equal(ev.text, "Jantar");
  const c = normalizarConversa({ id: "120@g.us", kind: "group", status: "snoozed", snoozeUntil: "2026-12-29T09:00:00.000Z", favorite: true, participants: [{ id: "351910000801", name: "Maria", admin: true, lid: "111@lid" }] });
  assert.equal(c.status, "snoozed"); assert.equal(c.snoozedUntil, "2026-12-29T09:00:00.000Z"); assert.equal(c.starred, true); assert.equal(c.participants?.[0].lid, "111@lid");
});

test("contrato (lote H): histórico sem as linhas soltas de reação e de voto", async () => {
  const { f } = falso([() => sessao(), () => json({ items: [{ id: "A", type: "text", content: { text: "x" }, reactions: [{ actorId: "me", emoji: "👍", fromMe: true }] }, { id: "R", type: "reaction" }, { id: "V", type: "poll_vote" }], nextCursor: null })]);
  const api = new ApiZt({ sessaoUrl: "/s", fetch: f });
  const p = await api.mensagens("351910000101", {});
  assert.deepEqual(p.items.map((m) => m.id), ["A"]); assert.equal(p.items[0].reactions[0].fromMe, true);
  await api.terminar();
});
