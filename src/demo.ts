/**
 * Modo de demonstração: dados FICTÍCIOS, sem rede. Implementa a mesma interface que o cliente real,
 * por isso a interface corre pelos mesmos caminhos (envio otimista, vistos, eventos, «a escrever…»).
 * Todos os nomes, números e empresas são inventados.
 */
import type { Agente, ApiCaixa, Contacto, Conversa, EnvioNovo, EstadoConversa, Etiqueta, Evento, Mensagem, NotaInterna, Pagina, RespostaRapida } from "./tipos.js";
import { ErroApi } from "./tipos.js";

const EU: Agente = { id: "ag-ana", name: "Ana Silva", role: "supervisor", online: true };
const AGENTES: Agente[] = [EU, { id: "ag-bruno", name: "Bruno Dias", role: "agent", online: true }, { id: "ag-carla", name: "Carla Mendes", role: "agent", online: false }];
const ETIQUETAS: Etiqueta[] = [
  { id: "lb-novo", name: "Cliente novo", color: "#3DD68C" }, { id: "lb-orc", name: "Orçamento", color: "#F5B83D" },
  { id: "lb-urg", name: "Urgente", color: "#F04438" }, { id: "lb-pos", name: "Pós-venda", color: "#7A8CFF" },
];

/** Imagem inventada (SVG) para as fotos da demonstração. */
function imagem(c1: string, c2: string, forma: "sol" | "monte" | "casa" | "caixa"): string {
  const formas = {
    sol: `<circle cx="300" cy="120" r="60" fill="#fff" opacity=".85"/><path d="M0 330 Q200 220 400 300 T800 280 V450 H0z" fill="#000" opacity=".25"/>`,
    monte: `<path d="M0 360 L180 170 L300 300 L430 120 L640 360z" fill="#fff" opacity=".5"/><circle cx="520" cy="90" r="36" fill="#fff" opacity=".8"/>`,
    casa: `<rect x="210" y="190" width="220" height="160" fill="#fff" opacity=".8"/><path d="M190 200 L320 100 L450 200z" fill="#fff"/><rect x="295" y="270" width="50" height="80" fill="${c1}"/>`,
    caixa: `<rect x="220" y="140" width="200" height="170" rx="10" fill="#fff" opacity=".85"/><path d="M220 190h200M320 140v170" stroke="${c2}" stroke-width="10"/>`,
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 450"><defs><linearGradient id="g" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="640" height="450" fill="url(#g)"/>${formas[forma]}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Áudio inventado: um tom curto em WAV, gerado no browser. */
function audioDemo(segundos = 7): string {
  if (typeof Blob === "undefined" || typeof URL === "undefined" || !URL.createObjectURL) return "";
  const taxa = 8000, n = taxa * segundos;
  const buf = new ArrayBuffer(44 + n * 2); const v = new DataView(buf);
  const esc = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  esc(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); esc(8, "WAVE"); esc(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, taxa, true); v.setUint32(28, taxa * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); esc(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) { const t = i / taxa; const env = Math.abs(Math.sin(t * 2.3)) * 0.25; v.setInt16(44 + i * 2, Math.sin(2 * Math.PI * (220 + 40 * Math.sin(t * 3)) * t) * env * 32767, true); }
  return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
}

const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
const ondas = (n = 40, s = 1) => Array.from({ length: n }, (_, i) => Math.round(20 + 70 * Math.abs(Math.sin(i * 0.7 * s) * Math.cos(i * 0.23))));

let seqId = 1000;
const mid = () => `demo-${++seqId}`;

interface Mundo { conversas: Conversa[]; mensagens: Map<string, Mensagem[]>; notas: Map<string, NotaInterna[]> }

function criarMundo(): Mundo {
  const conversas: Conversa[] = [];
  const mensagens = new Map<string, Mensagem[]>();
  const notas = new Map<string, NotaInterna[]>();
  const m = (chatId: string, min: number, fromMe: boolean, tipo: Mensagem["type"], texto: string | null, extra: Partial<Mensagem> = {}): Mensagem => ({
    id: mid(), chatId, fromMe, type: tipo, text: texto, reactions: [], status: fromMe ? "lida" : "recebida", timestamp: ago(min), ...extra,
  });
  const add = (c: Conversa, ms: Mensagem[]) => {
    conversas.push(c); mensagens.set(c.id, ms);
    const ult = ms[ms.length - 1];
    if (ult) { c.lastMessage = { ...ult }; c.lastMessageAt = ult.timestamp; }
  };

  // 1. Cliente novo, por ler, atribuída a mim
  let id = "351910000101";
  add({ id, name: "Marta Ribeiro", phone: id, kind: "direct", unread: 2, labels: ["lb-novo", "lb-orc"], assignee: EU, status: "open", about: "Sempre a caminho 🚲" }, [
    m(id, 60 * 26, false, "text", "Boa tarde! Vi o vosso anúncio e queria saber mais sobre a manutenção anual."),
    m(id, 60 * 26 - 3, true, "text", "Olá Marta, obrigada pelo contacto! 😊\nA manutenção anual inclui:\n- *revisão completa*\n- _substituição de filtros_\n- deslocação sem custos", { agent: EU }),
    m(id, 60 * 25, false, "text", "Perfeito. E quanto custa para um apartamento T2?", { reactions: [{ emoji: "👍", by: "ag-ana", byName: "Ana Silva", fromMe: true }] }),
    m(id, 60 * 25 - 2, true, "document", "Segue a tabela de preços.", { agent: EU, media: { mime: "application/pdf", name: "Tabela-precos-2027.pdf", bytes: 248_000, pages: 3 } }),
    m(id, 14, false, "text", "Obrigada! Já vi a tabela."),
    m(id, 12, false, "text", "Pode enviar o orçamento até amanhã? Prefiro a visita de manhã."),
  ]);

  // 2. Grupo da equipa comercial (fictício)
  id = "120363000000000001@g.us";
  const pp = [{ id: "351910000201", name: "Rui Matos" }, { id: "351910000202", name: "Sofia Antunes" }, { id: "351910000203", name: "Hugo Teixeira", admin: true }];
  add({ id, name: "Equipa Comercial · Norte", kind: "group", unread: 5, labels: [], assignee: null, status: "open", participantsCount: 4, participants: [...pp, { id: "eu", name: "Ana Silva", admin: true }] }, [
    m(id, 60 * 5, false, "system", "Hugo Teixeira mudou o assunto para «Equipa Comercial · Norte»"),
    m(id, 60 * 4, false, "text", "Bom dia a todos! Reunião às 10h na sala 2.", { author: pp[2] }),
    m(id, 60 * 4 - 1, false, "text", "Confirmado 👍", { author: pp[0] }),
    m(id, 60 * 3, false, "image", "A montra nova ficou assim", { author: pp[1], media: { mime: "image/svg+xml", width: 640, height: 450, url: imagem("#F2555A", "#7A3CFF", "caixa") }, reactions: [{ emoji: "😍", by: "351910000201", byName: "Rui Matos", fromMe: false }, { emoji: "🔥", by: "351910000203", byName: "Hugo Teixeira", fromMe: false }] }),
    m(id, 60 * 3 - 2, false, "text", "Está *fantástica*! 🎉", { author: pp[2] }),
    m(id, 35, false, "poll", null, { author: pp[2], poll: { name: "Almoço de equipa na sexta?", multiple: false, options: [{ name: "Sim, às 13h", votes: 2 }, { name: "Prefiro às 12h30", votes: 1 }, { name: "Não posso", votes: 0 }] } }),
    m(id, 20, false, "text", "Votem até quinta, por favor 🙏", { author: pp[2] }),
  ]);

  // 3. Media variada
  id = "351910000201";
  add({ id, name: "Rui Matos", phone: id, kind: "direct", unread: 0, labels: ["lb-pos"], assignee: AGENTES[1], status: "pending", about: "Disponível" }, [
    m(id, 60 * 50, false, "text", "Olá, recebi o equipamento mas tenho uma dúvida."),
    m(id, 60 * 50 - 1, false, "voice", null, { media: { mime: "audio/wav", seconds: 7, waveform: ondas(40, 1) } }),
    m(id, 60 * 49, true, "text", "Claro, Rui. Pode enviar uma foto da etiqueta?", { agent: AGENTES[1] }),
    m(id, 60 * 48, false, "image", null, { media: { mime: "image/svg+xml", width: 640, height: 450, url: imagem("#19A0FF", "#0A3D62", "monte") } }),
    m(id, 60 * 48 - 1, false, "video", "Aqui o barulho que faz", { media: { mime: "video/mp4", seconds: 12, width: 640, height: 360, thumbnail: imagem("#333", "#666", "sol") } }),
    m(id, 60 * 47, true, "text", "Obrigado. Vamos enviar um técnico amanhã entre as 9h e as 11h.", { agent: AGENTES[1], quoted: { id: "x", preview: "Aqui o barulho que faz", author: "Rui Matos", type: "video" } }),
    m(id, 60 * 47 - 1, false, "text", "Ótimo, fico a aguardar."),
  ]);

  // 4. Empresa com mensagens interativas
  id = "351210000301";
  add({ id, name: "Loja Bela Vista", phone: id, kind: "direct", unread: 1, isBusiness: true, labels: [], assignee: null, status: "open", about: "Loja de decoração · conta comercial" }, [
    m(id, 60 * 30, true, "interactive", null, { interactive: { body: "Olá! Escolha uma opção para continuarmos:", footer: "Responda com um botão", buttons: [{ text: "Ver catálogo" }, { text: "Falar com alguém" }, { text: "Horário" }] }, agent: EU }),
    m(id, 60 * 29, false, "button_reply", "Ver catálogo"),
    m(id, 60 * 28, true, "interactive", null, { interactive: { body: "Estas são as nossas categorias:", list: { button: "Ver categorias", sections: [{ title: "Interior", rows: [{ title: "Sofás", description: "Tecidos e pele" }, { title: "Iluminação" }] }, { title: "Exterior", rows: [{ title: "Jardim" }, { title: "Varandas", description: "Soluções compactas" }] }] } }, agent: EU }),
    m(id, 60 * 27, true, "interactive", null, { interactive: { cards: [
      { header: "Sofá Lisboa", image: imagem("#8E6E53", "#C9A27E", "casa"), body: "3 lugares · desde 899 €", buttons: [{ text: "Quero este" }] },
      { header: "Candeeiro Aurora", image: imagem("#F5B83D", "#FF7A92", "sol"), body: "Luz quente regulável", buttons: [{ text: "Quero este" }] },
    ] }, agent: EU }),
    m(id, 9, false, "text", "Têm o sofá Lisboa em cinzento?"),
  ]);

  // 5. Sondagem, localização e contacto
  id = "351910000202";
  add({ id, name: "Sofia Antunes", phone: id, kind: "direct", unread: 0, starred: true, labels: [], assignee: EU, status: "open", about: "Arquitetura & interiores" }, [
    m(id, 60 * 72, false, "location", null, { location: { latitude: 41.1496, longitude: -8.6109, name: "Escritório", address: "Rua Inventada, 100, Porto" } }),
    m(id, 60 * 72 - 1, true, "text", "Obrigada, Sofia. Chegamos às 15h.", { agent: EU }),
    m(id, 60 * 71, false, "contact", null, { contacts: [{ name: "Daniel Rocha", phone: "+351 910 000 204", org: "Rocha Obras (fictício)" }] }),
    m(id, 60 * 70, true, "text", "Vou falar com ele hoje. 👍", { agent: EU, starred: true }),
    m(id, 60 * 2, false, "text", "Segue a ligação para a pasta partilhada: https://exemplo.pt/pasta-ficticia"),
  ]);

  // 6. Contacto que pediu STOP
  id = "351910000205";
  add({ id, name: "Pedro Lima", phone: id, kind: "direct", unread: 0, optedOut: true, labels: [], assignee: null, status: "resolved" }, [
    m(id, 60 * 24 * 3, true, "text", "Olá Pedro, a sua encomenda já está pronta para levantamento.", { agent: AGENTES[2] }),
    m(id, 60 * 24 * 3 - 30, false, "text", "STOP"),
    m(id, 60 * 24 * 3 - 30, true, "system", "O contacto pediu para não receber mais mensagens (STOP)."),
  ]);

  // 7. Fixada, silenciada, resolvida
  id = "351910000206";
  add({ id, name: "Ana Costa", phone: id, kind: "direct", unread: 0, pinned: true, mutedUntil: -1, labels: ["lb-pos"], assignee: EU, status: "resolved" }, [
    m(id, 60 * 6, false, "text", "Muito obrigada pela ajuda! Ficou tudo resolvido 🙌"),
    m(id, 60 * 6 - 1, true, "text", "Nós é que agradecemos, Ana. Bom fim de semana!", { agent: EU, reactions: [{ emoji: "❤️", by: id, byName: "Ana Costa", fromMe: false }] }),
  ]);

  // 8. Editada, apagada, falhada
  id = "351910000203";
  add({ id, name: "Hugo Teixeira", phone: id, kind: "direct", unread: 0, labels: ["lb-urg"], assignee: EU, status: "open" }, [
    m(id, 60 * 3, false, "text", "Podes confirmar a morada de entrega?"),
    m(id, 60 * 3 - 1, true, "text", "Rua das Flores Imaginárias, 25 — 2.º esquerdo", { agent: EU, edited: true }),
    m(id, 60 * 3 - 2, false, "text", null, { deleted: true }),
    m(id, 60 * 2, true, "text", "Envio a fatura ainda hoje.", { agent: EU, status: "falhou", erro: "Rede" }),
  ]);

  // 9. Pendente com outro agente
  id = "351910000207";
  add({ id, name: "Inês Carvalho", phone: id, kind: "direct", unread: 0, labels: ["lb-orc"], assignee: AGENTES[2], status: "pending" }, [
    m(id, 60 * 20, true, "text", "Inês, enviámos a proposta. Diga-nos se tiver dúvidas.", { agent: AGENTES[2], status: "entregue" }),
  ]);
  notas.set(id, [{ id: "nt-1", chatId: id, text: "Cliente pediu desconto de 5%. Aguardar aprovação da direção.", author: { id: "ag-carla", name: "Carla Mendes" }, createdAt: ago(60 * 19) }]);

  // 10. Sem atribuição, a escrever
  id = "351910000204";
  add({ id, name: "Daniel Rocha", phone: id, kind: "direct", unread: 1, labels: [], assignee: null, status: "open" }, [
    m(id, 4, false, "text", "Boa tarde, ainda estão abertos hoje?"),
  ]);

  // 11. Nota interna na conversa
  id = "351910000208";
  add({ id, name: "Ginásio Atlas", phone: id, kind: "direct", unread: 0, isBusiness: true, labels: [], assignee: AGENTES[1], status: "open" }, [
    m(id, 60 * 30, false, "text", "Queremos renovar o contrato por mais um ano."),
    { ...m(id, 60 * 29, true, "note", "Confirmar o preço antigo antes de responder. @Ana Silva", { agent: AGENTES[1] }), internal: true, status: "enviada" },
    m(id, 60 * 28, true, "text", "Excelente notícia! Enviamos a renovação hoje.", { agent: AGENTES[1] }),
  ]);

  // 12. Arquivadas
  id = "351910000209";
  add({ id, name: "Marco Pinto", phone: id, kind: "direct", unread: 0, archived: true, labels: [], assignee: null, status: "resolved" }, [
    m(id, 60 * 24 * 12, false, "text", "Obrigado, até à próxima!"),
  ]);
  id = "351910000210";
  add({ id, name: "Fornecedor Exemplo", phone: id, kind: "direct", unread: 1, archived: true, labels: [], assignee: null, status: "open", isBusiness: true }, [
    m(id, 60 * 24 * 2, false, "image", "Nova coleção", { media: { mime: "image/svg+xml", width: 640, height: 450, url: imagem("#3DD68C", "#0A5E3C", "sol") } }),
  ]);
  return { conversas, mensagens, notas };
}

export class ApiDemo implements ApiCaixa {
  readonly demo = true;
  private mundo = criarMundo();
  private ouvintes = new Set<(e: Evento) => void>();
  private seq = 1;
  private audio = "";
  private temporizadores = new Set<ReturnType<typeof setTimeout>>();

  agente(): Agente { return EU; }
  async iniciar(): Promise<void> {
    this.audio = audioDemo(7);
    for (const ms of this.mundo.mensagens.values()) for (const x of ms) if (x.type === "voice" && x.media) x.media.url = this.audio;
  }
  async terminar(): Promise<void> { for (const t of this.temporizadores) clearTimeout(t); this.ouvintes.clear(); }
  async capacidades(): Promise<Set<string>> { return new Set(["*"]); }
  async saude() { return { connected: true }; }

  private depois(ms: number, f: () => void) { const t = setTimeout(() => { this.temporizadores.delete(t); f(); }, ms); this.temporizadores.add(t); }
  private emitir(type: string, data: Record<string, unknown>) { const e: Evento = { sequence: ++this.seq, type, data }; for (const o of this.ouvintes) o(e); }
  private copia<T>(x: T): T { return JSON.parse(JSON.stringify(x)); }
  private chat(id: string): Conversa { const c = this.mundo.conversas.find((x) => x.id === id); if (!c) throw new ErroApi(404, "NOT_FOUND", "Conversa não encontrada"); return c; }
  private achar(id: string): Mensagem { for (const ms of this.mundo.mensagens.values()) { const m = ms.find((x) => x.id === id); if (m) return m; } throw new ErroApi(404, "NOT_FOUND", "Mensagem não encontrada"); }
  private tocarConversa(c: Conversa, m: Mensagem) { c.lastMessage = { ...m }; c.lastMessageAt = m.timestamp; }

  async conversas(f: Parameters<ApiCaixa["conversas"]>[0]): Promise<Pagina<Conversa>> {
    let l = this.mundo.conversas.slice();
    if (f.archived !== undefined) l = l.filter((c) => !!c.archived === f.archived);
    if (f.q) { const q = f.q.toLowerCase(); l = l.filter((c) => (c.name ?? "").toLowerCase().includes(q) || c.id.includes(q.replace(/\D/g, "") || "§")); }
    l.sort((a, b) => String(b.lastMessageAt).localeCompare(String(a.lastMessageAt)));
    return { items: this.copia(l), nextCursor: null };
  }
  async conversa(id: string) { return this.copia(this.chat(id)); }
  async mensagens(chatId: string): Promise<Pagina<Mensagem>> {
    const l = (this.mundo.mensagens.get(chatId) ?? []).slice().reverse();
    return { items: this.copia(l), nextCursor: null };
  }
  async mensagem(id: string) { return this.copia(this.achar(id)); }
  async pesquisar(f: { q: string; chatId?: string; type?: string; starred?: boolean }): Promise<Pagina<Mensagem>> {
    const out: Mensagem[] = [];
    const q = (f.q || "").toLowerCase();
    for (const [cid, ms] of this.mundo.mensagens) {
      if (f.chatId && cid !== f.chatId) continue;
      for (const m of ms) {
        if (m.internal || m.deleted) continue;
        if (f.starred && !m.starred) continue;
        if (f.type === "link" ? !/https?:\/\//.test(m.text ?? "") : f.type && m.type !== f.type && !(f.type === "audio" && m.type === "voice")) continue;
        if (q && !(m.text ?? "").toLowerCase().includes(q)) continue;
        out.push(m);
      }
    }
    out.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    return { items: this.copia(out.slice(0, 50)), nextCursor: null };
  }
  async recibos(id: string) {
    const m = this.achar(id);
    const h = [{ status: "sent", observedAt: m.timestamp }];
    if (["entregue", "lida", "ouvida"].includes(m.status)) h.push({ status: "delivered", observedAt: new Date(Date.parse(m.timestamp) + 4000).toISOString() });
    if (["lida", "ouvida"].includes(m.status)) h.push({ status: "read", observedAt: new Date(Date.parse(m.timestamp) + 60000).toISOString() });
    return { state: m.status, history: h };
  }

  async enviar(e: EnvioNovo, chave: string) {
    const c = this.chat(e.to);
    if (c.optedOut) throw new ErroApi(403, "OPTED_OUT", "Este contacto pediu para não receber mensagens");
    if (c.blocked) throw new ErroApi(403, "BLOCKED", "Contacto bloqueado");
    const id = mid();
    const m: Mensagem = {
      id, clientId: chave, chatId: c.id, fromMe: true, type: e.type, text: e.text ?? e.caption ?? null, reactions: [], status: "enviada", timestamp: new Date().toISOString(),
      agent: EU, quoted: e.replyTo ? (() => { try { const q = this.achar(e.replyTo!); return { id: q.id, preview: q.text ?? "", author: q.fromMe ? "Você" : (q.author?.name ?? c.name ?? ""), type: q.type, fromMe: q.fromMe }; } catch { return null; } })() : null,
      media: e.mediaId ? this.medias.get(e.mediaId) ?? null : null, location: e.location ?? null, contacts: e.contacts ?? null,
      poll: e.poll ? { name: e.poll.name, multiple: e.poll.multiple, options: e.poll.options.map((o) => ({ name: o, votes: 0 })) } : null,
    };
    this.depois(350, () => {
      this.mundo.mensagens.get(c.id)!.push(m); this.tocarConversa(c, m);
      this.emitir("message.sent", { message: this.copia(m), clientId: chave });
      this.depois(900, () => { m.status = "entregue"; this.emitir("message.status", { ids: [id], status: "delivered", chatId: c.id }); });
      this.depois(2200, () => { m.status = "lida"; this.emitir("message.status", { ids: [id], status: "read", chatId: c.id }); });
      if (c.kind === "direct" && !c.optedOut) {
        this.depois(2600, () => this.emitir("presence.updated", { chatId: c.id, state: "typing" }));
        this.depois(5200, () => {
          this.emitir("presence.updated", { chatId: c.id, state: "online" });
          const r: Mensagem = { id: mid(), chatId: c.id, fromMe: false, type: "text", text: respostaDemo(e.text ?? ""), reactions: [], status: "recebida", timestamp: new Date().toISOString() };
          this.mundo.mensagens.get(c.id)!.push(r); this.tocarConversa(c, r); c.unread += 1;
          this.emitir("message.received", { message: this.copia(r) });
          this.emitir("chat.updated", { chat: this.copia(c) });
        });
      }
    });
    return { id, state: "queued" };
  }
  private medias = new Map<string, Mensagem["media"]>();
  async carregarMedia(f: Blob, nome: string) {
    const id = `media-${++seqId}`;
    this.medias.set(id, { mime: f.type, name: nome, bytes: f.size, url: URL.createObjectURL(f) });
    return { id };
  }
  async urlMedia(m: Mensagem) { return m.media?.url ?? m.media?.thumbnail ?? null; }
  async marcarLidas(chatId: string) { const c = this.chat(chatId); c.unread = 0; c.markedUnread = false; }
  async alterarConversa(id: string, p: Partial<Conversa>) {
    const c = this.chat(id);
    if (p.pinned && !c.pinned && this.mundo.conversas.filter((x) => x.pinned).length >= 3) throw new ErroApi(409, "PIN_LIMIT", "Só pode fixar até 3 conversas");
    Object.assign(c, p); this.emitir("chat.updated", { chat: this.copia(c) });
  }
  async limparConversa(id: string) { this.mundo.mensagens.set(id, []); const c = this.chat(id); c.lastMessage = null; this.emitir("chat.updated", { chat: this.copia(c) }); }
  async apagarConversa(id: string) { this.mundo.conversas = this.mundo.conversas.filter((c) => c.id !== id); this.emitir("chat.deleted", { chatId: id }); }
  async bloquear(chatId: string, sim: boolean) { const c = this.chat(chatId); c.blocked = sim; this.emitir("chat.updated", { chat: this.copia(c) }); }
  async reagir(id: string, emoji: string | null) {
    const m = this.achar(id);
    m.reactions = m.reactions.filter((r) => !r.fromMe);
    if (emoji) m.reactions.push({ emoji, by: EU.id, byName: EU.name, fromMe: true });
    this.emitir("message.reaction_updated", { messageId: id, chatId: m.chatId, reactions: this.copia(m.reactions) });
  }
  async editar(id: string, text: string) { const m = this.achar(id); m.text = text; m.edited = true; this.emitir("message.edited", { message: this.copia(m) }); }
  async apagar(id: string, para: "me" | "everyone") {
    const m = this.achar(id);
    if (para === "me") { const l = this.mundo.mensagens.get(m.chatId)!; l.splice(l.indexOf(m), 1); this.emitir("message.deleted", { messageId: id, chatId: m.chatId, for: "me" }); }
    else { m.deleted = true; m.text = null; m.media = null; this.emitir("message.deleted", { messageId: id, chatId: m.chatId, for: "everyone" }); }
  }
  async reencaminhar(id: string, para: string[]) {
    const o = this.achar(id);
    for (const p of para.slice(0, 5)) await this.enviar({ to: p, type: o.type, text: o.text ?? undefined }, `fw-${id}-${p}`);
  }
  async fixar(id: string, sim: boolean) { const m = this.achar(id); m.pinned = sim; this.emitir("message.pinned", { messageId: id, chatId: m.chatId, pinned: sim }); }
  async favoritar(id: string, sim: boolean) { this.achar(id).starred = sim; }
  async votar(id: string, opcoes: string[]) {
    const m = this.achar(id); if (!m.poll) return;
    for (const o of m.poll.options) { if (o.mine) { o.votes--; o.mine = false; } if (opcoes.includes(o.name)) { o.votes++; o.mine = true; } }
    this.emitir("poll.vote_updated", { messageId: id, chatId: m.chatId, poll: this.copia(m.poll) });
  }
  async ouvida() { /* nada */ }
  async presenca() { /* o contacto fictício não vê nada */ }
  async contactos(q: string): Promise<Contacto[]> {
    const l: Contacto[] = this.mundo.conversas.filter((c) => c.kind === "direct").map((c) => ({ id: c.id, name: c.name, phone: c.phone ?? c.id, about: c.about ?? null, isBusiness: c.isBusiness }));
    l.push({ id: "351910000299", name: "Teresa Gomes", phone: "351910000299", about: "Olá! Estou a usar o WhatsApp." });
    const t = q.toLowerCase();
    return l.filter((c) => !t || (c.name ?? "").toLowerCase().includes(t) || (c.phone ?? "").includes(t));
  }
  async resolverNumero(n: string) {
    const d = n.replace(/\D/g, "");
    if (d.length < 9) return { exists: false };
    if (d.endsWith("0000")) return { exists: false };
    if (!this.mundo.conversas.some((c) => c.id === d)) this.mundo.conversas.push({ id: d, name: null, phone: d, kind: "direct", unread: 0, labels: [], assignee: null, status: "open" }), this.mundo.mensagens.set(d, []);
    return { exists: true, chatId: d, name: null };
  }
  async agentes() { return this.copia(AGENTES); }
  async etiquetas() { return this.copia(ETIQUETAS); }
  async etiquetar(chatId: string, etiquetaId: string, sim: boolean) {
    const c = this.chat(chatId); const s = new Set(c.labels ?? []);
    if (sim) s.add(etiquetaId); else s.delete(etiquetaId);
    c.labels = [...s]; this.emitir("chat.updated", { chat: this.copia(c) });
  }
  async atribuir(chatId: string, agenteId: string | null) { const c = this.chat(chatId); c.assignee = AGENTES.find((a) => a.id === agenteId) ?? null; this.emitir("chat.assigned", { chat: this.copia(c) }); }
  async mudarEstado(chatId: string, estado: EstadoConversa, ate?: string | null) { const c = this.chat(chatId); c.status = estado; c.snoozedUntil = ate ?? null; this.emitir("chat.status_changed", { chat: this.copia(c) }); }
  async notas(chatId: string) { return this.copia(this.mundo.notas.get(chatId) ?? []); }
  async criarNota(chatId: string, text: string) {
    const n: NotaInterna = { id: `nt-${++seqId}`, chatId, text, author: { id: EU.id, name: EU.name }, createdAt: new Date().toISOString() };
    if (!this.mundo.notas.has(chatId)) this.mundo.notas.set(chatId, []);
    this.mundo.notas.get(chatId)!.push(n);
    const m: Mensagem = { id: n.id, chatId, fromMe: true, type: "note", internal: true, text, reactions: [], status: "enviada", timestamp: n.createdAt, agent: EU };
    this.mundo.mensagens.get(chatId)?.push(m);
    this.depois(50, () => this.emitir("note.created", { note: this.copia(n) }));
    return this.copia(n);
  }
  async apagarNota(chatId: string, id: string) { this.mundo.notas.set(chatId, (this.mundo.notas.get(chatId) ?? []).filter((n) => n.id !== id)); this.emitir("note.deleted", { chatId, noteId: id }); }
  async respostasRapidas(): Promise<RespostaRapida[]> {
    return [
      { id: "qr-1", shortcut: "ola", title: "Saudação", body: "Olá {{nome}}! Obrigado pelo contacto. Em que podemos ajudar?" },
      { id: "qr-2", shortcut: "horario", title: "Horário", body: "Estamos abertos de segunda a sexta, das 9h às 19h, e ao sábado das 10h às 13h." },
      { id: "qr-3", shortcut: "obrigado", title: "Agradecimento", body: "Obrigado, {{nome}}! Qualquer dúvida, estamos por aqui. 😊" },
    ];
  }
  async previsualizarResposta(id: string, v: Record<string, string>) {
    const r = (await this.respostasRapidas()).find((x) => x.id === id);
    return (r?.body ?? "").replace(/\{\{(\w+)\}\}/g, (_x, k: string) => v[k] ?? "");
  }
  async agendar(to: string, text: string, quando: string, chave: string) {
    const c = this.chat(to);
    const m: Mensagem = { id: mid(), clientId: chave, chatId: c.id, fromMe: true, type: "text", text, reactions: [], status: "agendada", timestamp: new Date().toISOString(), scheduledFor: quando, agent: EU };
    this.mundo.mensagens.get(c.id)!.push(m);
    this.depois(200, () => this.emitir("message.sent", { message: this.copia(m), clientId: chave }));
    return { id: m.id };
  }
  async atividade() { /* nada */ }
  private notasNegocio = new Map<string, string>([["351910000101", "Prefere ser contactada de manhã. Cliente desde 2025."]]);
  async notaNegocio(chatId: string) { return this.notasNegocio.get(chatId) ?? ""; }
  async guardarNotaNegocio(chatId: string, text: string) { this.notasNegocio.set(chatId, text); }
  async denunciar(chatId: string, bloquear: boolean) { if (bloquear) await this.bloquear(chatId, true); }

  eventos(aoEvento: (e: Evento) => void, aoEstado: (estado: "ligado" | "a-ligar" | "desligado") => void): () => void {
    this.ouvintes.add(aoEvento);
    aoEstado("a-ligar");
    this.depois(300, () => aoEstado("ligado"));
    // Um colega a ver uma conversa e o Daniel a escrever, para mostrar a caixa partilhada.
    this.depois(1500, () => this.emitir("agent.activity", { chatId: "351910000201", agent: { id: "ag-bruno", name: "Bruno Dias" }, activity: "viewing" }));
    this.depois(2000, () => this.emitir("presence.updated", { chatId: "351910000204", state: "typing" }));
    this.depois(9000, () => this.emitir("presence.updated", { chatId: "351910000204", state: "online" }));
    return () => { this.ouvintes.delete(aoEvento); };
  }
}

function respostaDemo(t: string): string {
  const s = t.toLowerCase();
  if (/obrigad|thank|gracias|merci|grazie|danke/.test(s)) return "Nós é que agradecemos! 😊";
  if (/\?$/.test(s.trim())) return "Boa pergunta! Já lhe digo qualquer coisa.";
  if (/olá|ola|bom dia|boa tarde|hello|hi\b|hola|bonjour|ciao|hallo/.test(s)) return "Olá! Tudo bem? 👋";
  return "Recebido, obrigado! 👍";
}
