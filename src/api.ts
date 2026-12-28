/**
 * Cliente da API v2 do Z·TitusOne para o browser. TODAS as chamadas da caixa passam por aqui
 * (é o único sítio a ajustar se o contrato da API mudar).
 *
 * Segurança: o browser nunca vê o token da instância nem o da conta. A caixa pede uma sessão curta (`zte_…`)
 * ao servidor do próprio site (`sessao-url`) ou a uma função (`obterSessao`), guarda-a só em memória e renova-a
 * 2 minutos antes de acabar, pelo mesmo caminho.
 */
import { TempoReal } from "./tempo-real.js";
import {
  ErroApi, type Agente, type ApiCaixa, type Contacto, type Conversa, type EnvioNovo, type EstadoConversa, type EstadoEnvio, type Etiqueta,
  type Evento, type Interativo, type Mensagem, type NotaInterna, type Pagina, type RespostaRapida, type Sessao, type Sondagem, type TipoMensagem,
} from "./tipos.js";

type Obj = Record<string, unknown>;
const str = (v: unknown): string => (v === null || v === undefined ? "" : String(v));
const obj = (v: unknown): Obj => (v && typeof v === "object" ? (v as Obj) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
/** Um id só com dígitos mostra-se como número; um LID não se mostra (não é um telefone). */
const numeroVisivel = (id: string): string => (/^\d{8,15}$/.test(id) ? `+${id}` : "");

// ---------------------------------------------------------------- normalização (exportada para os testes)

const ESTADOS: Record<string, EstadoEnvio> = {
  queued: "pendente", pending: "pendente", sending: "pendente", sent: "enviada", server: "enviada", server_ack: "enviada",
  delivered: "entregue", delivery_ack: "entregue", received_by_device: "entregue", read: "lida", seen: "lida", played: "ouvida",
  failed: "falhou", error: "falhou", received: "recebida", inbound: "recebida", scheduled: "agendada",
  // nomes da API legada
  pendente: "pendente", enviada: "enviada", entregue: "entregue", lida: "lida", ouvida: "ouvida", falhou: "falhou", recebida: "recebida", agendada: "agendada",
  SENT: "enviada", RECEIVED: "entregue", READ: "lida", PLAYED: "ouvida", ERROR: "falhou", FAILED: "falhou", PENDING: "pendente",
};
export function normalizarEstado(v: unknown, fromMe = true): EstadoEnvio {
  const s = str(v);
  if (!s) return fromMe ? "enviada" : "recebida";
  return ESTADOS[s] ?? ESTADOS[s.toLowerCase()] ?? (fromMe ? "enviada" : "recebida");
}

const TIPOS: Record<string, TipoMensagem> = {
  text: "text", chat: "text", conversation: "text", image: "image", video: "video", gif: "gif", ptv: "video", audio: "audio",
  voice: "voice", ptt: "voice", document: "document", sticker: "sticker", location: "location", live_location: "location",
  contact: "contact", contacts: "contact", vcard: "contact", poll: "poll", interactive: "interactive", buttons: "interactive",
  list: "interactive", carousel: "interactive", template: "interactive", button_reply: "button_reply", list_reply: "button_reply",
  event: "event", system: "system", notification: "system", note: "note", internal_note: "note", view_once: "view_once", call: "call",
  revoked: "text", link: "text", ptt_video: "video", poll_vote: "system", reaction: "system",
};
export function normalizarTipo(v: unknown): TipoMensagem { return TIPOS[str(v).toLowerCase()] ?? (str(v) ? "unknown" : "text"); }

/** Botões do DTO (`{ id, text, type, url, phone, code }`) → botões da caixa. */
function normBotoes(v: unknown): NonNullable<Interativo["buttons"]> {
  return arr(v).map((x) => { const b = obj(x); const t = str(b.type); return { id: str(b.id) || undefined, text: str(b.text ?? b.title ?? b.displayText), type: (["reply", "url", "call", "copy"].includes(t) ? t : "reply") as "reply", url: str(b.url) || undefined }; }).filter((b) => b.text);
}
/** `interactive` da API v2 (botões, lista, modelo, native flow, carrossel) → modelo da caixa. As respostas (`kind: "reply"`) não têm corpo próprio. */
export function normalizarInterativo(v: unknown): Interativo | null {
  if (!v || typeof v !== "object") return null;
  const i = obj(v);
  if (str(i.kind) === "reply") return null;
  const lista = i.list ? obj(i.list) : null;
  const r: Interativo = {
    header: str(i.header) || undefined, body: str(i.body) || undefined, footer: str(i.footer) || undefined,
    buttons: normBotoes(i.buttons),
    list: lista ? { button: str(lista.button), sections: arr(lista.sections).map((x) => { const sc = obj(x); return { title: str(sc.title) || undefined, rows: arr(sc.rows).map((y) => { const rw = obj(y); return { id: str(rw.id) || undefined, title: str(rw.title), description: str(rw.description) || undefined }; }) }; }) } : undefined,
    cards: arr(i.cards).map((x) => { const k = obj(x); return { header: str(k.header) || undefined, image: str(k.image ?? k.thumbnail) || undefined, body: str(k.body) || undefined, buttons: normBotoes(k.buttons) }; }),
  };
  if (!r.buttons?.length) delete r.buttons;
  if (!r.cards?.length) delete r.cards;
  return r;
}
/** `poll` da API (`question`, `options[{name}]`, `maxSelections`) ou já com votos (`name`, `options[{name, votes}]`) → sondagem da caixa. */
export function normalizarSondagem(v: unknown): Sondagem | null {
  if (!v || typeof v !== "object") return null;
  const p = obj(v);
  const ops = arr(p.options).map((x) => { const o = obj(x); const voters = arr(o.voters).map(str); return { name: str(o.name ?? o.optionName), votes: Number(o.votes ?? voters.length) || 0, voters, mine: o.mine === true }; });
  const comVotos = arr(p.options).some((x) => obj(x).votes !== undefined);
  const max = p.maxSelections !== undefined ? Number(p.maxSelections) : undefined;
  return { name: str(p.name ?? p.question), options: ops, multiple: typeof p.multiple === "boolean" ? p.multiple : max !== undefined ? max !== 1 : false,
    total: p.total !== undefined ? Number(p.total) : undefined, ...(comVotos ? {} : { parcial: true }) };
}

export function normalizarMensagem(raw: unknown): Mensagem {
  const r = obj(raw);
  const c = obj(r.content);
  const fromMe = typeof r.fromMe === "boolean" ? r.fromMe : r.direction === "outbound";
  const media = obj(r.media ?? c.media);
  let type = normalizarTipo(r.type);
  // A API v2 diz «audio» para as notas de voz e marca-as com media.ptt.
  if (type === "audio" && media.ptt === true) type = "voice";
  if (type === "video" && media.gif === true) type = "gif";
  const autor = r.author && typeof r.author === "object" ? obj(r.author) : typeof r.author === "string" && r.author ? { id: r.author } : null;
  const temMedia = Object.keys(media).length > 0 || ["image", "video", "gif", "audio", "voice", "document", "sticker"].includes(type);
  const quoted = r.quoted ? obj(r.quoted) : r.quotedMessageId ? { id: r.quotedMessageId } : null;
  const autorCitado = quoted ? (quoted.author && typeof quoted.author === "object" ? obj(quoted.author) : null) : null;
  const evento = r.event ? obj(r.event) : null;
  const agente = r.agent ? obj(r.agent) : r.agentId ? { id: r.agentId, name: r.agentName } : null;
  return {
    id: str(r.id ?? r.messageId),
    clientId: r.clientId ? str(r.clientId) : undefined,
    chatId: str(r.chatId ?? r.phone),
    fromMe,
    author: autor ? { id: str(autor.id), name: str(autor.name) || undefined } : r.authorId ? { id: str(r.authorId), name: str(r.authorName ?? r.senderName) || undefined } : null,
    type,
    text: (r.text ?? c.text ?? c.caption ?? r.caption ?? (evento ? evento.name : null) ?? null) as string | null,
    media: temMedia ? {
      mime: str(media.mime ?? media.mimeType) || undefined, name: str(media.name ?? media.fileName ?? c.fileName) || undefined,
      bytes: Number(media.bytes ?? media.size ?? 0) || undefined, seconds: Number(media.seconds ?? media.duration ?? 0) || undefined,
      width: Number(media.width ?? 0) || undefined, height: Number(media.height ?? 0) || undefined,
      thumbnail: str(media.thumbnail) ? (str(media.thumbnail).startsWith("data:") ? str(media.thumbnail) : `data:image/jpeg;base64,${str(media.thumbnail)}`) : undefined,
      url: str(media.url ?? media.contentUrl) || undefined, pages: Number(media.pages ?? 0) || undefined, waveform: arr(media.waveform).map(Number),
    } : null,
    quoted: quoted ? { id: str(quoted.id), preview: str(quoted.preview ?? quoted.text) || undefined,
      author: (autorCitado ? str(autorCitado.name) || numeroVisivel(str(autorCitado.id)) : str(quoted.author ?? quoted.authorName)) || undefined,
      type: quoted.type ? normalizarTipo(quoted.type) : undefined, fromMe: quoted.fromMe === true } : null,
    reactions: arr(r.reactions).map((x) => { const o = obj(x); return { emoji: str(o.emoji), by: str(o.by ?? o.actorId), byName: str(o.byName ?? o.name) || undefined, fromMe: o.fromMe === true || o.actorId === "me" }; }).filter((x) => x.emoji),
    status: normalizarEstado(r.status ?? r.state, fromMe),
    edited: r.edited === true, deleted: r.deleted === true || (!!r.deleted && typeof r.deleted === "object") || r.revoked === true || str(r.type) === "revoked",
    starred: r.starred === true, pinned: r.pinned === true,
    viewOnce: r.viewOnce === true || c.viewOnce === true || media.viewOnce === true,
    interactive: normalizarInterativo(r.interactive),
    poll: normalizarSondagem(r.poll),
    location: r.location ? (obj(r.location) as unknown as Mensagem["location"]) : (c.latitude !== undefined ? { latitude: Number(c.latitude), longitude: Number(c.longitude), name: str(c.name) || undefined, address: str(c.address) || undefined } : null),
    contacts: r.contacts ? arr(r.contacts).map((x) => { const k = obj(x); const p0 = obj(arr(k.phones)[0]); return { name: str(k.name) || "—", phone: str(k.phone ?? p0.waId ?? p0.number) || undefined, org: str(k.org) || undefined }; }) : null,
    mentions: arr(r.mentions).map((x) => { const o = obj(x); return { id: str(o.id), name: str(o.name) || undefined, tag: str(o.tag) || undefined }; }).filter((x) => x.id),
    agent: agente ? { id: str(agente.id), name: str(agente.name) || undefined } : null,
    internal: r.internal === true || type === "note",
    timestamp: str(r.timestamp ?? r.occurredAt ?? r.createdAt) || new Date().toISOString(),
    scheduledFor: r.scheduledFor ? str(r.scheduledFor) : null,
  };
}

export function normalizarConversa(raw: unknown): Conversa {
  const r = obj(raw);
  const id = str(r.id ?? r.chatId ?? r.phone);
  const kind = (["direct", "group", "channel", "broadcast"].includes(str(r.kind)) ? str(r.kind) : id.endsWith("@g.us") ? "group" : "direct") as Conversa["kind"];
  const ult = r.lastMessage ? obj(r.lastMessage) : null;
  // O contrato manda o responsável só como id (o nome vem de GET /agents); aceita-se também o objeto.
  const ass = r.assignee ? (typeof r.assignee === "string" ? { id: r.assignee, name: "" } : obj(r.assignee)) : null;
  const muted = r.mutedUntil === -1 || r.mutedUntil === "always" || r.mutedUntil === "forever" ? -1 : r.mutedUntil ? new Date(isNaN(Number(r.mutedUntil)) ? str(r.mutedUntil) : Number(r.mutedUntil)).getTime() : null;
  return {
    id, name: (str(r.name) || null), phone: str(r.phone) || (kind === "direct" && /^\d+$/.test(id) ? id : null), kind,
    pictureUrl: str(r.pictureUrl) || null,
    lastMessage: ult ? { ...normalizarMensagem({ ...ult, chatId: id }), preview: str(ult.preview ?? ult.text) || undefined } : null,
    lastMessageAt: str(r.lastMessageAt ?? ult?.timestamp ?? ult?.occurredAt) || null,
    unread: Number(r.unread ?? r.unreadCount ?? 0) || 0, markedUnread: r.markedUnread === true, pinned: r.pinned === true, archived: r.archived === true,
    mutedUntil: muted && (muted === -1 || muted > Date.now()) ? muted : null, starred: r.starred === true || r.favorite === true,
    labels: arr(r.labels).map((x) => (typeof x === "object" ? str(obj(x).id) : str(x))),
    assignee: ass && str(ass.id) ? { id: str(ass.id), name: str(ass.name) } : null,
    status: (["open", "pending", "resolved", "snoozed"].includes(str(r.status)) ? str(r.status) : "open") as EstadoConversa,
    snoozedUntil: str(r.snoozedUntil ?? r.snoozeUntil) || null, isBusiness: r.isBusiness === true, participantsCount: Number(r.participantsCount ?? 0) || undefined,
    participants: arr(r.participants).map((x) => { const o = obj(x); return { id: str(o.id), name: str(o.name) || undefined, admin: o.admin === true, lid: str(o.lid) || undefined }; }),
    optedOut: r.optedOut === true, blocked: r.blocked === true, about: str(r.about) || null, businessNote: str(r.businessNote) || null,
    version: (r.revision ?? r.version ?? null) as string | number | null, ephemeral: Number(r.ephemeral ?? 0) || null,
  };
}

export function normalizarSessao(raw: unknown): Sessao {
  const r = obj(obj(raw).session ?? raw);
  const token = str(r.token ?? r.accessToken ?? r.access_token);
  if (!token) throw new ErroApi(401, "SESSION_INVALID", "A resposta da sessão não traz token.");
  let expiresAt = str(r.expiresAt ?? r.expires_at);
  const segundos = Number(r.expiresIn ?? r.expires_in ?? r.ttlSeconds ?? 0);
  if (!expiresAt && segundos) expiresAt = new Date(Date.now() + segundos * 1000).toISOString();
  const ag = r.agent ? obj(r.agent) : null;
  return {
    token, expiresAt: expiresAt || undefined, sessionId: str(r.sessionId ?? r.id) || undefined, instanceId: str(r.instanceId) || undefined,
    apiUrl: str(r.apiUrl) || undefined, scopes: arr(r.scopes).map(str),
    agent: ag ? { id: str(ag.id), name: str(ag.name) || str(ag.id), role: (str(ag.role) || "agent") as Agente["role"] } : undefined,
  };
}

/** `Retry-After` em segundos ou em data HTTP → Date. */
export function lerRetryAfter(v: string | null | undefined, agora = Date.now()): Date | null {
  if (!v) return null;
  const n = Number(v);
  if (!isNaN(n)) return new Date(agora + n * 1000);
  const d = Date.parse(v);
  return isNaN(d) ? null : new Date(d);
}

export function novaChave(): string {
  const c = globalThis.crypto as Crypto | undefined;
  if (c?.randomUUID) return c.randomUUID();
  return "k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

// ---------------------------------------------------------------- cliente

export interface OpcoesApi {
  apiUrl?: string;
  instancia?: string;
  /** Endpoint do backend do site que devolve a sessão `{token, expiresAt, …}`. */
  sessaoUrl?: string;
  /** Alternativa ao endpoint: função do site que devolve a sessão. */
  obterSessao?: () => Promise<Sessao | Obj>;
  /** Sessão já obtida (modo iframe: vem por postMessage). */
  sessaoInicial?: Sessao;
  fetch?: typeof fetch;
  aoTerminarSessao?: () => void;
}

export class ApiZt implements ApiCaixa {
  readonly demo = false;
  private sessao: Sessao | null = null;
  private renovar: ReturnType<typeof setTimeout> | null = null;
  private aRenovar: Promise<Sessao> | null = null;
  private objetos = new Map<string, string>();
  private f: typeof fetch;
  private tr: TempoReal | null = null;

  constructor(private o: OpcoesApi) { this.f = o.fetch ?? fetch.bind(globalThis); if (o.sessaoInicial) this.sessao = o.sessaoInicial; }

  get base(): string { return (this.sessao?.apiUrl || this.o.apiUrl || "https://z.titusone.pt").replace(/\/+$/, ""); }
  get instancia(): string { return this.sessao?.instanceId || this.o.instancia || ""; }
  agente(): Agente | null { return this.sessao?.agent ?? null; }
  escopos(): string[] { return this.sessao?.scopes ?? []; }

  /** Pede (ou renova) a sessão ao servidor do site. */
  async obterSessao(): Promise<Sessao> {
    if (this.aRenovar) return this.aRenovar;
    this.aRenovar = (async () => {
      let s: Sessao;
      if (this.o.obterSessao) s = normalizarSessao(await this.o.obterSessao());
      else if (this.o.sessaoUrl) {
        const r = await this.f(this.o.sessaoUrl, { method: "POST", credentials: "include", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify({ instanceId: this.o.instancia || undefined }) });
        if (!r.ok) throw new ErroApi(r.status, "SESSION_REFUSED", "O servidor do site recusou a sessão.");
        s = normalizarSessao(await r.json());
      } else if (this.sessao) s = this.sessao;
      else throw new ErroApi(401, "SESSION_MISSING", "Falta o atributo sessao-url (ou obterSessao).");
      this.sessao = { ...s, agent: s.agent ?? this.sessao?.agent };
      this.agendarRenovacao();
      return this.sessao;
    })();
    try { return await this.aRenovar; } finally { this.aRenovar = null; }
  }

  /** Modo iframe: a sessão chega de fora. */
  definirSessao(s: Sessao): void { this.sessao = s; this.agendarRenovacao(); }

  private agendarRenovacao(): void {
    if (this.renovar) clearTimeout(this.renovar);
    if (!this.sessao?.expiresAt) return;
    const falta = new Date(this.sessao.expiresAt).getTime() - Date.now() - 120_000;
    this.renovar = setTimeout(() => void this.renovarSessao(), Math.max(5_000, falta));
  }

  /** Renova 2 min antes do fim: primeiro na API (`POST /v2/embed-sessions/refresh`, até `refreshUntil`), depois no servidor do site. */
  async renovarSessao(): Promise<void> {
    try {
      const r = await this.f(`${this.base}/v2/embed-sessions/refresh`, { method: "POST", headers: { Accept: "application/json", Authorization: `Bearer ${this.sessao?.token ?? ""}` }, credentials: "omit" });
      if (!r.ok) throw new ErroApi(r.status, "REFRESH_FAILED", "");
      const n = normalizarSessao(await r.json());
      this.sessao = { ...this.sessao, ...n, agent: n.agent ?? this.sessao?.agent, apiUrl: n.apiUrl ?? this.sessao?.apiUrl };
      this.agendarRenovacao();
    } catch {
      if (!this.o.sessaoUrl && !this.o.obterSessao) return this.terminouSessao();
      try { this.sessao = null; await this.obterSessao(); } catch { this.terminouSessao(); }
    }
  }

  /** «Terminar sessão»: revoga a sessão na API (corta logo o fluxo SSE) e esquece o token. */
  async revogar(): Promise<void> {
    const s = this.sessao;
    if (s?.sessionId) await this.f(`${this.base}/v2/embed-sessions/${encodeURIComponent(s.sessionId)}`, { method: "DELETE", headers: { Authorization: `Bearer ${s.token}` }, credentials: "omit" }).catch(() => undefined);
    await this.terminar();
  }

  private terminouSessao(): void { this.sessao = null; this.tr?.parar(); this.o.aoTerminarSessao?.(); }

  async iniciar(): Promise<void> { if (!this.sessao) await this.obterSessao(); }
  async terminar(): Promise<void> {
    if (this.renovar) clearTimeout(this.renovar);
    this.tr?.parar();
    for (const u of this.objetos.values()) URL.revokeObjectURL(u);
    this.objetos.clear();
    this.sessao = null;
  }

  private async token(): Promise<string> {
    if (!this.sessao) await this.obterSessao();
    return this.sessao!.token;
  }

  /** Pedido à API v2 com o token de sessão; renova uma vez se der 401. */
  async pedido<T = unknown>(metodo: string, caminho: string, op: { corpo?: unknown; consulta?: Record<string, unknown>; chave?: string; cabecalhos?: Record<string, string>; bruto?: boolean; binario?: Blob } = {}, repetiu = false): Promise<T> {
    const qs = op.consulta ? Object.entries(op.consulta).filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join("&") : "";
    const url = `${this.base}/v2/instances/${encodeURIComponent(this.instancia)}${caminho}${qs ? `?${qs}` : ""}`;
    const cab: Record<string, string> = { Accept: "application/json", Authorization: `Bearer ${await this.token()}`, ...(op.cabecalhos ?? {}) };
    if (op.chave) cab["Idempotency-Key"] = op.chave;
    let body: BodyInit | undefined;
    if (op.binario) { body = op.binario; cab["Content-Type"] = "application/octet-stream"; }
    else if (op.corpo !== undefined) { body = JSON.stringify(op.corpo); cab["Content-Type"] = "application/json"; }
    let r: Response;
    try { r = await this.f(url, { method: metodo, headers: cab, body, credentials: "omit" }); }
    catch (e) { throw new ErroApi(0, "NETWORK", (e as Error).message || "Sem ligação"); }
    if (r.status === 401 && !repetiu && (this.o.sessaoUrl || this.o.obterSessao)) {
      try { this.sessao = null; await this.obterSessao(); } catch { this.terminouSessao(); throw new ErroApi(401, "SESSION_EXPIRED", "A sessão terminou."); }
      return this.pedido<T>(metodo, caminho, op, true);
    }
    if (!r.ok) {
      const p = obj(await r.json().catch(() => ({})));
      const erro = new ErroApi(r.status, str(p.code) || `HTTP_${r.status}`, str(p.detail ?? p.title ?? p.message ?? p.error) || `HTTP ${r.status}`, lerRetryAfter(r.headers.get("retry-after")), p);
      if (r.status === 401) this.terminouSessao();
      throw erro;
    }
    if (op.bruto) return r as unknown as T;
    if (r.status === 204) return null as T;
    const t = await r.text();
    return (t ? JSON.parse(t) : null) as T;
  }

  // ------------------------------------------------ leitura

  async capacidades(): Promise<Set<string>> {
    const r = obj(await this.pedido("GET", "/capabilities"));
    const s = new Set<string>();
    const itens = Array.isArray(r.items) ? r.items : Array.isArray(r.capabilities) ? r.capabilities : null;
    // Devolve os nomes disponíveis e, com «!» à frente, os que a API diz NÃO estarem disponíveis (a caixa esconde-os).
    if (itens) for (const x of itens) { const o = obj(x); const n = str(o.name ?? o.id ?? o.capability); if (!n) continue; s.add(o.supported === false || o.available === false ? `!${n}` : n); }
    else for (const [k, v] of Object.entries(obj(r.capabilities ?? r))) { const o = obj(v); s.add(v === false || o.supported === false || o.available === false ? `!${k}` : k); }
    this.favoritasNoServidor = s.has("chats.favorite");
    return s;
  }
  async saude(): Promise<{ connected: boolean }> { const r = obj(await this.pedido("GET", "/health")); return { connected: r.connected !== false }; }

  async conversas(f: Parameters<ApiCaixa["conversas"]>[0]): Promise<Pagina<Conversa>> {
    const r = obj(await this.pedido("GET", "/chats", { consulta: { limit: f.limit ?? 50, cursor: f.cursor, q: f.q, archived: f.archived === undefined ? undefined : String(f.archived), kind: f.kind, unread: f.unread ? "true" : undefined, assignee: f.assignee, status: f.status, label: f.label, starred: f.starred ? "true" : undefined } }));
    return { items: arr(r.items).map(normalizarConversa), nextCursor: (r.nextCursor as string) ?? null };
  }
  async conversa(id: string): Promise<Conversa> {
    try { return normalizarConversa(await this.pedido("GET", `/chats/${encodeURIComponent(id)}`)); }
    catch (e) {
      if ((e as ErroApi).status !== 404 && (e as ErroApi).status !== 405) throw e;
      const p = await this.conversas({ q: id, limit: 5 });
      const c = p.items.find((x) => x.id === id) ?? p.items[0];
      if (!c) throw e;
      return c;
    }
  }
  async mensagens(chatId: string, f: { cursor?: string | null; after?: string; limit?: number }): Promise<Pagina<Mensagem>> {
    const r = obj(await this.pedido("GET", `/chats/${encodeURIComponent(chatId)}/messages`, { consulta: { limit: f.limit ?? 50, cursor: f.cursor, from: f.after, order: f.after ? "asc" : "desc" } }));
    // As reações e os votos chegam dentro da mensagem a que pertencem (`reactions[]`, GET …/poll): as linhas soltas não se mostram.
    return { items: arr(r.items).filter((x) => !["reaction", "poll_vote"].includes(str(obj(x).type))).map(normalizarMensagem), nextCursor: (r.nextCursor as string) ?? null };
  }
  async mensagem(id: string): Promise<Mensagem> { return normalizarMensagem(await this.pedido("GET", `/messages/${encodeURIComponent(id)}`)); }
  async pesquisar(f: { q: string; chatId?: string; type?: string; starred?: boolean; limit?: number }): Promise<Pagina<Mensagem>> {
    // Texto e ligações: índice de texto completo (`GET /messages/search`); favoritas e tipos: `GET /messages`.
    if ((f.q || f.type === "link") && !f.starred && !this.semPesquisaCompleta) {
      try {
        const r = obj(await this.pedido("GET", "/messages/search", { consulta: { q: f.q || undefined, chatId: f.chatId, type: f.type, limit: f.limit ?? 30 } }));
        return { items: arr(r.items).map(normalizarMensagem), nextCursor: (r.nextCursor as string) ?? null };
      } catch (e) { if (![404, 405].includes((e as ErroApi).status)) throw e; this.semPesquisaCompleta = true; }
    }
    const r = obj(await this.pedido("GET", "/messages", { consulta: { q: f.q || undefined, chatId: f.chatId, type: f.type === "link" ? undefined : f.type, starred: f.starred ? "true" : undefined, limit: f.limit ?? 30 } }));
    let items = arr(r.items).map(normalizarMensagem);
    if (f.type === "link") items = items.filter((m) => /https?:\/\//.test(m.text ?? ""));
    return { items, nextCursor: (r.nextCursor as string) ?? null };
  }
  private semPesquisaCompleta = false;
  /** O servidor guarda as conversas favoritas (`chats.favorite`); sem isso ficam no browser. */
  favoritasNoServidor = false;
  async sondagem(id: string) {
    const r = obj(await this.pedido("GET", `/messages/${encodeURIComponent(id)}/poll`));
    const max = Number(r.maxSelections ?? 1);
    const eu = this.sessao?.agent?.id;
    return { name: str(r.question ?? r.name), multiple: max !== 1, total: Number(r.totalVoters ?? 0) || undefined,
      options: arr(r.options).map((x) => { const o = obj(x); const voters = arr(o.voters).map(str); return { name: str(o.name), votes: Number(o.votes ?? voters.length) || 0, voters, mine: voters.includes("me") || (!!eu && voters.includes(eu)) }; }) };
  }
  async reacoes(id: string) {
    const r = obj(await this.pedido("GET", `/messages/${encodeURIComponent(id)}/reactions`));
    return arr(r.items).map((x) => { const o = obj(x); const by = str(o.actorId ?? o.by); return { emoji: str(o.emoji), by, byName: str(o.name) || undefined, fromMe: by === "me" || o.fromMe === true }; }).filter((x) => x.emoji);
  }
  async subscreverPresenca(chatId: string) { await this.pedido("POST", `/chats/${encodeURIComponent(chatId)}/presence/subscribe`); }
  async notaNegocio(chatId: string) { const r = obj(await this.pedido("GET", `/chats/${encodeURIComponent(chatId)}/business-note`)); return str(r.text); }
  async guardarNotaNegocio(chatId: string, text: string) { await this.pedido("PUT", `/chats/${encodeURIComponent(chatId)}/business-note`, { corpo: { text }, chave: novaChave() }); }
  async denunciar(chatId: string, bloquear: boolean) { await this.pedido("POST", `/contacts/${encodeURIComponent(chatId)}/report`, { corpo: { block: bloquear }, chave: novaChave() }); }
  async recibos(id: string) {
    const r = obj(await this.pedido("GET", `/messages/${encodeURIComponent(id)}/receipts`));
    return { state: str(r.currentState ?? r.state), history: arr(r.history).map((x) => { const o = obj(x); return { status: str(o.status), observedAt: str(o.observedAt ?? o.at) }; }) };
  }
  async contactos(q: string): Promise<Contacto[]> {
    const r = obj(await this.pedido("GET", "/contacts", { consulta: { q: q || undefined, limit: 50 } }));
    return arr(r.items).map((x) => { const o = obj(x); return { id: str(o.id ?? o.phone), name: str(o.name) || null, phone: str(o.phone) || null, pictureUrl: str(o.pictureUrl) || null, about: str(o.about) || null, isBusiness: o.isBusiness === true }; });
  }
  async resolverNumero(numero: string) {
    const n = numero.replace(/\D+/g, "");
    try {
      const r = obj(await this.pedido("POST", "/contacts/check", { corpo: { phones: [n] } }));
      const x = obj(arr(r.results ?? r.items)[0]);
      return { exists: x.exists !== false && x.valid !== false, chatId: str(x.chatId ?? x.phone ?? n), name: str(x.name) || null };
    } catch (e) {
      // Sem a rota de verificação (ou com o número desligado, 409), deixa abrir: o envio falha com o motivo certo.
      if ([404, 405, 409, 501].includes((e as ErroApi).status)) return { exists: true, chatId: n, name: null };
      throw e;
    }
  }
  async agentes(): Promise<Agente[]> { const r = obj(await this.pedido("GET", "/agents")); return arr(r.items ?? r).map((x) => { const o = obj(x); return { id: str(o.id), name: str(o.name), role: str(o.role) as Agente["role"], online: o.online === true }; }); }
  async etiquetas(): Promise<Etiqueta[]> {
    // Etiquetas do WhatsApp Business: a cor vem como índice (0–19) da paleta do WhatsApp.
    const r = obj(await this.pedido("GET", "/business/labels"));
    return arr(r.items ?? r).map((x) => { const o = obj(x); const c = o.color; return { id: str(o.id), name: str(o.name), color: typeof c === "number" ? CORES_ETIQUETAS[c % CORES_ETIQUETAS.length] : str(c) || "#8a94a6" }; });
  }
  async notas(chatId: string): Promise<NotaInterna[]> { const r = obj(await this.pedido("GET", `/chats/${encodeURIComponent(chatId)}/notes`, { consulta: { limit: 100 } })); return arr(r.items).map((x) => normNota(x, chatId)); }
  async respostasRapidas(): Promise<RespostaRapida[]> { const r = obj(await this.pedido("GET", "/quick-replies", { consulta: { limit: 200 } })); return arr(r.items).map((x) => { const o = obj(x); return { id: str(o.id), shortcut: str(o.shortcut), title: str(o.title) || undefined, body: str(o.body) }; }); }
  async previsualizarResposta(id: string, variaveis: Record<string, string>): Promise<string> { const r = obj(await this.pedido("POST", `/quick-replies/${encodeURIComponent(id)}/preview`, { corpo: { variables: variaveis } })); return str(r.text ?? r.body ?? r.preview ?? r.rendered); }

  /** URL para mostrar a media: o assinado da API ou um blob descarregado com o token de sessão. */
  async urlMedia(m: Mensagem): Promise<string | null> {
    if (m.media?.url) return m.media.url;
    const chave = m.id;
    if (this.objetos.has(chave)) return this.objetos.get(chave)!;
    try {
      const r = await this.pedido<Response>("GET", `/messages/${encodeURIComponent(m.id)}/media`, { bruto: true, cabecalhos: { Accept: "*/*" } });
      const ct = r.headers.get("content-type") || "";
      if (ct.includes("application/json")) { const j = obj(await r.json()); if (str(j.url)) return str(j.url); return null; }
      const u = URL.createObjectURL(await r.blob());
      this.objetos.set(chave, u);
      return u;
    } catch { return null; }
  }

  // ------------------------------------------------ escrita (todas com Idempotency-Key)

  async enviar(m: EnvioNovo, chave: string) {
    const corpo: Obj = { to: m.to, type: m.type, text: m.text, caption: m.caption, mediaId: m.mediaId, fileName: m.fileName, replyTo: m.replyTo };
    if (m.mentions?.length) corpo.mentions = m.mentions;
    if (m.location) Object.assign(corpo, { latitude: m.location.latitude, longitude: m.location.longitude, name: m.location.name, address: m.location.address });
    if (m.contacts?.length === 1) { corpo.type = "contact"; corpo.contact = { name: m.contacts[0].name, phone: m.contacts[0].phone }; }
    else if (m.contacts?.length) { corpo.type = "contacts"; corpo.contacts = m.contacts.map((k) => ({ name: k.name, phones: k.phone ? [k.phone] : [] })); }
    if (m.poll) corpo.poll = { question: m.poll.name, options: m.poll.options, maxSelections: m.poll.multiple ? m.poll.options.length : 1 };
    for (const k of Object.keys(corpo)) if (corpo[k] === undefined) delete corpo[k];
    const r = obj(await this.pedido("POST", "/messages", { corpo, chave }));
    return { id: str(r.id ?? r.messageId), state: str(r.state) || "queued" };
  }
  async carregarMedia(f: Blob, nome: string) { const r = obj(await this.pedido("POST", "/media", { binario: f, consulta: { fileName: nome }, chave: novaChave() })); return { id: str(r.id ?? r.mediaId) }; }
  async marcarLidas(chatId: string, ids: string[]) { if (ids.length) await this.pedido("POST", "/messages/read", { corpo: { items: ids.slice(0, 100).map((messageId) => ({ chatId, messageId })) }, chave: novaChave() }); }
  async alterarConversa(id: string, p: Partial<Conversa>) {
    // Nomes do contrato: archived, pinned, muteUntil (ISO | "forever" | null), unread.
    const corpo: Obj = {};
    if (p.archived !== undefined) corpo.archived = p.archived;
    if (p.pinned !== undefined) corpo.pinned = p.pinned;
    if (p.mutedUntil !== undefined) corpo.muteUntil = p.mutedUntil === null ? null : p.mutedUntil === -1 ? "forever" : new Date(p.mutedUntil).toISOString();
    if (p.markedUnread !== undefined) corpo.unread = p.markedUnread;
    // Favorita: no servidor (`favorite`) quando ele a guarda; senão fica no browser (o WhatsApp não a expõe ao dispositivo ligado).
    if (p.starred !== undefined && this.favoritasNoServidor) corpo.favorite = p.starred;
    if (!Object.keys(corpo).length) return;
    await this.pedido("PATCH", `/chats/${encodeURIComponent(id)}`, { corpo, chave: novaChave() });
  }
  async limparConversa(id: string) { await this.pedido("POST", `/chats/${encodeURIComponent(id)}/clear`, { chave: novaChave() }); }
  async apagarConversa(id: string) { await this.pedido("DELETE", `/chats/${encodeURIComponent(id)}`, { chave: novaChave() }); }
  async bloquear(chatId: string, sim: boolean) { await this.pedido(sim ? "PUT" : "DELETE", `/contacts/${encodeURIComponent(chatId)}/block`, { chave: novaChave() }); }
  async reagir(id: string, emoji: string | null) {
    if (emoji) await this.pedido("PUT", `/messages/${encodeURIComponent(id)}/reaction`, { corpo: { emoji }, chave: novaChave() });
    else await this.pedido("DELETE", `/messages/${encodeURIComponent(id)}/reaction`, { chave: novaChave() });
  }
  async editar(id: string, text: string) { await this.pedido("PATCH", `/messages/${encodeURIComponent(id)}`, { corpo: { text }, chave: novaChave() }); }
  async apagar(id: string, para: "me" | "everyone") { await this.pedido("DELETE", `/messages/${encodeURIComponent(id)}`, { consulta: { for: para }, chave: novaChave() }); }
  async reencaminhar(id: string, para: string[]) { await this.pedido("POST", `/messages/${encodeURIComponent(id)}/forward`, { corpo: { to: para.slice(0, 5) }, chave: novaChave() }); }
  async fixar(id: string, sim: boolean, duracao: "24h" | "7d" | "30d" = "7d") { await this.pedido(sim ? "PUT" : "DELETE", `/messages/${encodeURIComponent(id)}/pin`, { corpo: sim ? { duration: duracao } : undefined, chave: novaChave() }); }
  async favoritar(id: string, sim: boolean) { await this.pedido("PUT", `/messages/${encodeURIComponent(id)}/star`, { corpo: { starred: sim }, chave: novaChave() }); }
  async votar(id: string, opcoes: string[]) { await this.pedido("POST", `/messages/${encodeURIComponent(id)}/poll-vote`, { corpo: { options: opcoes }, chave: novaChave() }); }
  async ouvida(id: string) { await this.pedido("POST", `/messages/${encodeURIComponent(id)}/played`, { chave: novaChave() }); }
  async presenca(chatId: string, state: "typing" | "recording" | "paused") { await this.pedido("POST", `/chats/${encodeURIComponent(chatId)}/presence`, { corpo: { state } }); }
  async etiquetar(chatId: string, etiquetaId: string, sim: boolean) { await this.pedido(sim ? "PUT" : "DELETE", `/business/labels/${encodeURIComponent(etiquetaId)}/chats/${encodeURIComponent(chatId)}`, { chave: novaChave() }); }
  /** Atendimento (frente C): `PATCH /chats/{id}/assignment` com a revisão; 409 se outra pessoa mudou primeiro. */
  async atribuir(chatId: string, agenteId: string | null, versao?: string | number | null) {
    await this.pedido("PATCH", `/chats/${encodeURIComponent(chatId)}/assignment`, { corpo: { assignee: agenteId, ...(versao !== undefined && versao !== null ? { revision: Number(versao) } : {}) }, chave: novaChave() });
  }
  /** Estado de atendimento; «Adiar» = `status: "snoozed"` com `snoozeUntil` (a API reabre sozinha nessa hora ou quando chega mensagem). */
  async mudarEstado(chatId: string, estado: EstadoConversa, ate?: string | null, versao?: string | number | null) {
    if (estado === "snoozed" && !ate) throw new ErroApi(400, "VALIDATION_ERROR", "Falta a data até quando adiar.");
    await this.pedido("PATCH", `/chats/${encodeURIComponent(chatId)}/assignment`, { corpo: { status: estado, ...(estado === "snoozed" ? { snoozeUntil: ate } : {}), ...(versao !== undefined && versao !== null ? { revision: Number(versao) } : {}) }, chave: novaChave() });
  }
  async criarNota(chatId: string, text: string, chave: string) { return normNota(await this.pedido("POST", `/chats/${encodeURIComponent(chatId)}/notes`, { corpo: { text }, chave }), chatId); }
  async apagarNota(chatId: string, id: string) { await this.pedido("DELETE", `/chats/${encodeURIComponent(chatId)}/notes/${encodeURIComponent(id)}`, { chave: novaChave() }); }
  async agendar(to: string, text: string, quando: string, chave: string) { const r = obj(await this.pedido("POST", "/scheduled-messages", { corpo: { to, text, scheduleAt: quando }, chave })); return { id: str(r.id) }; }
  async atividade(chatId: string, a: "viewing" | "typing" | "idle") { await this.pedido("POST", `/chats/${encodeURIComponent(chatId)}/agent-activity`, { corpo: { state: a } }); }

  // ------------------------------------------------ tempo real

  eventos(aoEvento: (e: Evento) => void, aoEstado: (estado: "ligado" | "a-ligar" | "desligado") => void): () => void {
    const chave = `zt-caixa:seq:${this.instancia}`;
    const guardar = {
      obter: () => { try { return Number(sessionStorage.getItem(chave) || 0); } catch { return 0; } },
      definir: (n: number) => { try { sessionStorage.setItem(chave, String(n)); } catch { /* sem armazenamento */ } },
    };
    const criar = (entregar: (e: Evento) => void, estado: (s: "ligado" | "a-ligar" | "desligado") => void = aoEstado) => new TempoReal({
      urlFluxo: () => `${this.base}/v2/instances/${encodeURIComponent(this.instancia)}/events/stream`,
      token: () => this.token(),
      bilhete: async () => { try { const r = obj(await this.pedido("POST", "/events/stream-ticket")); return str(r.ticket) || null; } catch { return null; } },
      sondar: async (after) => { const r = obj(await this.pedido("GET", "/events", { consulta: { after: after || undefined, limit: 200 } })); return arr(r.items).map((x) => { const o = obj(x); return { id: str(o.id), sequence: Number(o.sequence), type: str(o.type), data: obj(o.data), occurredAt: str(o.occurredAt) }; }); },
      reconciliar: async () => entregar({ sequence: 0, type: "zt.reconciliar", data: {} }),
      aoEvento: entregar, aoEstado: estado, fetch: this.f, guardar,
    });
    // Um só fluxo por browser: o separador líder (Web Locks) recebe e reparte pelos outros (BroadcastChannel).
    const nav = (typeof navigator !== "undefined" ? navigator : null) as (Navigator & { locks?: LockManager }) | null;
    if (nav?.locks && typeof BroadcastChannel !== "undefined") {
      const canal = new BroadcastChannel(`zt-caixa:${this.instancia}`);
      let fechado = false; let largar: (() => void) | null = null;
      canal.onmessage = (ev) => { const d = ev.data as { t?: string; e?: Evento; s?: string }; if (d?.t === "ev" && d.e) aoEvento(d.e); else if (d?.t === "estado" && d.s) aoEstado(d.s as "ligado"); };
      aoEstado("a-ligar");
      void nav.locks.request(`zt-caixa-fluxo:${this.instancia}`, () => new Promise<void>((solta) => {
        if (fechado) return solta();
        largar = solta;
        this.tr = criar(
          (e) => { aoEvento(e); try { canal.postMessage({ t: "ev", e }); } catch { /* canal fechado */ } },
          (s) => { aoEstado(s); try { canal.postMessage({ t: "estado", s }); } catch { /* canal fechado */ } },
        );
        this.tr.iniciar();
      }));
      // Os outros separadores consideram-se ligados enquanto o líder estiver vivo.
      setTimeout(() => { if (!largar && !fechado) aoEstado("ligado"); }, 1500);
      return () => { fechado = true; this.tr?.parar(); canal.close(); (largar as (() => void) | null)?.(); };
    }
    this.tr = criar(aoEvento);
    this.tr.iniciar();
    const online = () => this.tr?.religarJa();
    if (typeof window !== "undefined") window.addEventListener("online", online);
    return () => { this.tr?.parar(); if (typeof window !== "undefined") window.removeEventListener("online", online); };
  }
}

/** Paleta das etiquetas do WhatsApp Business (índice 0–19). */
const CORES_ETIQUETAS = ["#FF9DFF", "#D3A91D", "#6D7CCE", "#D7E752", "#00D0E2", "#FFC5C7", "#93CEAC", "#F74848", "#00A0F2", "#83E422", "#FFAF04", "#B5EBFF", "#9BA6FF", "#9368CF", "#4A5DFF", "#C6E3A2", "#FF62C6", "#E0E0E0", "#FF9B6A", "#B15CFF"];

function normNota(x: unknown, chatId: string): NotaInterna {
  const o = obj(x);
  // `author` pode ser um objeto ou o ator da API («embed:<sessão>:<agentId>»).
  let a: { id: string; name: string };
  if (typeof o.author === "string") { const id = o.author.replace(/^embed:[^:]+:/, ""); a = { id, name: "" }; }
  else { const b = obj(o.author ?? o.agent); a = { id: str(b.id), name: str(b.name) }; }
  return { id: str(o.id), chatId, text: str(o.text ?? o.body), author: a, createdAt: str(o.createdAt ?? o.timestamp) || new Date().toISOString() };
}
