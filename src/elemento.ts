/**
 * <zt-caixa>: a caixa de conversas Z·TitusOne (Custom Element com Shadow DOM, sem frameworks).
 * Fiel ao WhatsApp Web: lista, conversa, barra de escrever, painel direito, atalhos e telemóvel a 390 px.
 * Mais a caixa partilhada: atribuição, estado da conversa, notas internas e autoria por agente.
 */
import { ApiZt, normalizarConversa, normalizarMensagem, novaChave } from "./api.js";
import { ApiDemo } from "./demo.js";
import { LISTA_CATEGORIAS, REACOES_RAPIDAS, pesquisarEmojis } from "./emojis.js";
import { CSS as ESTILOS } from "./estilos.js";
import { escapar as esc, escaparAtr as ea, textoSimples } from "./formatar.js";
import { avatar, corDe, formatarNumero, htmlMensagem, nomeConversa, previa } from "./html.js";
import { NOMES_IDIOMAS, Tradutor, diasEntre, escolherIdioma, type Chave } from "./i18n.js";
import { MARCA_ZT, icone } from "./icones.js";
import { ErroApi, type Agente, type ApiCaixa, type Conversa, type EstadoConversa, type Etiqueta, type Evento, type Mensagem, type NotaInterna, type RespostaRapida, type Sessao } from "./tipos.js";

export const VERSAO = "1.1.0";
const LIGACAO_ZT = "https://z.titusone.pt/?utm_source=caixa&utm_medium=rodape&ref=caixa";

interface Defs { tema: "escuro" | "claro" | "sistema"; letra: "pequena" | "normal" | "grande"; enterEnvia: boolean; duploClique: boolean; aEscrever: boolean; notif: boolean; som: boolean; preverTexto: boolean; soAtribuidas: boolean }
const DEFS: Defs = { tema: "sistema", letra: "normal", enterEnvia: true, duploClique: true, aEscrever: true, notif: false, som: true, preverTexto: true, soAtribuidas: false };

interface ItemMenu { texto?: string; icone?: string; perigo?: boolean; marcado?: boolean; acao?: () => void; sub?: () => ItemMenu[]; tit?: string; sep?: boolean }

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
const CAT_NOMES: Record<string, string[]> = {
  "pt-PT": ["Smileys e pessoas", "Gestos", "Animais e natureza", "Comida e bebida", "Atividades", "Viagens e locais", "Objetos", "Símbolos", "Bandeiras"],
  en: ["Smileys", "People", "Animals & nature", "Food & drink", "Activities", "Travel & places", "Objects", "Symbols", "Flags"],
};

export class ZtCaixa extends HTMLElement {
  static get observedAttributes() { return ["lang", "tema", "theme", "cor", "titulo", "logo", "densidade", "letra", "modo", "mode", "demo", "atalhos", "shortcuts", "funcoes", "features"]; }

  private sr: ShadowRoot;
  private t = new Tradutor("pt-PT");
  private api: ApiCaixa | null = null;
  private iniciado = false;
  private montado = false;
  private fecharEventos: (() => void) | null = null;
  private _obterSessao: (() => Promise<Sessao | Record<string, unknown>>) | null = null;

  // estado
  private conversas = new Map<string, Conversa>();
  private cursorLista: string | null = null;
  private aCarregarLista = true;
  private msgs = new Map<string, Mensagem[]>();
  private cursoresMsgs = new Map<string, string | null>();
  private aberta: string | null = null;
  private filtro = "todas";
  private verArquivadas = false;
  private pesquisa = "";
  private resultadosMsg: Mensagem[] = [];
  private presencas = new Map<string, { state: string; lastSeen?: string | null; ate: number }>();
  private atividades = new Map<string, { nome: string; atividade: string; ate: number }>();
  private resposta: Mensagem | null = null;
  private editando: Mensagem | null = null;
  private modoNota = false;
  private selecao: Set<string> | null = null;
  private painel: string | null = null;
  private ecra: "lista" | "conversa" | "painel" = "lista";
  private ligacao: "ligado" | "a-ligar" | "desligado" = "a-ligar";
  private numeroLigado = true;
  private sessaoTerminou = false;
  private erroArranque: string | null = null;
  private bloqueioAte: Date | null = null;
  private agentes: Agente[] = [];
  private etiquetas: Etiqueta[] = [];
  private respostas: RespostaRapida[] = [];
  private notas = new Map<string, NotaInterna[]>();
  private indisponiveis = new Set<string>();
  private defs: Defs = { ...DEFS };
  private novasAbaixo = 0;
  private porLerAoAbrir: { chat: string; desde: string; n: number } | null = null;
  private fixadaIdx = 0;
  private sobreLista: null | "nova" = null;
  private bolhaAberta = false;
  private gravacao: { rec: MediaRecorder; stream: MediaStream; partes: Blob[]; inicio: number; acumulado: number; pausado: boolean; relogio: ReturnType<typeof setInterval>; analisador?: AnalyserNode; ctx?: AudioContext; niveis: number[]; cancelado?: boolean } | null = null;
  private audio: HTMLAudioElement | null = null;
  private aTocar: { id: string; chatId: string; prog: number; vel: number; aTocar: boolean } | null = null;
  private ouvidas = new Set<string>();
  private ultimoAEscrever = 0;
  private pausaAEscrever: ReturnType<typeof setTimeout> | null = null;
  private sugest: Sugest | null = null;
  private focoAntes: HTMLElement | null = null;
  private quadroPendente = 0;
  private temporizadorPesquisa: ReturnType<typeof setTimeout> | null = null;
  private obs: ResizeObserver | null = null;
  private largura: "estreita" | "media" | "larga" | "muito-larga" = "muito-larga";
  private premir: { t: ReturnType<typeof setTimeout>; x: number; y: number; alvo: HTMLElement } | null = null;
  private deslizar: { x: number; y: number; id: string; el: HTMLElement } | null = null;
  private mediaQuery: MediaQueryList | null = null;

  constructor() {
    super();
    this.sr = this.attachShadow({ mode: "open", delegatesFocus: false });
    try { this.defs = { ...DEFS, ...JSON.parse(localStorage.getItem("zt-caixa:defs") || "{}") }; } catch { /* sem armazenamento */ }
  }

  // ------------------------------------------------------------------ API pública

  /** Função do site que devolve a sessão `{token, expiresAt, …}` (alternativa a `sessao-url`). */
  get obterSessao() { return this._obterSessao; }
  set obterSessao(f) { this._obterSessao = f; if (this.isConnected && !this.iniciado) queueMicrotask(() => this.iniciar()); }
  /** Nome em inglês, como na especificação. */
  get getSessionToken() { return this._obterSessao; }
  set getSessionToken(f) { this.obterSessao = f; }
  /** Substituir textos: `caixa.strings = { escreva: "Responda ao cliente" }`. */
  set strings(s: Partial<Record<Chave, string>>) { this.t.substituir(s); if (this.montado) this.renderTudo(); }

  abrirConversa(numeroOuId: string) { void this.abrirPorNumero(numeroOuId); }
  definirIdioma(l: string) { this.setAttribute("lang", l); }
  definirTema(t: "claro" | "escuro" | "sistema" | "light" | "dark" | "system") { this.setAttribute("tema", t); }
  async terminarSessao() { await this.api?.revogar?.().catch(() => undefined); await this.parar(); this.sessaoTerminou = true; this.renderTudo(); }
  openChat(x: string) { this.abrirConversa(x); }
  setLang(l: string) { this.definirIdioma(l); }
  setTheme(t: "light" | "dark" | "system") { this.definirTema(t); }
  logout() { return this.terminarSessao(); }
  get versao() { return VERSAO; }

  // ------------------------------------------------------------------ ciclo de vida

  connectedCallback() {
    if (!this.montado) this.montar();
    queueMicrotask(() => this.iniciar());
  }
  disconnectedCallback() { void this.parar(); this.obs?.disconnect(); }
  attributeChangedCallback(nome: string, antigo: string | null, novo: string | null) {
    if (!this.montado || antigo === novo) return;
    if (nome === "lang") { this.t.definir(novo || escolherIdioma(null)); this.renderTudo(); }
    else if (nome === "demo") { void this.parar().then(() => this.iniciar()); }
    else this.aplicarAparencia(), this.renderTudo();
  }

  private atr(...nomes: string[]): string | null { for (const n of nomes) { const v = this.getAttribute(n); if (v !== null) return v; } return null; }
  private get raiz(): HTMLElement { return this.sr.querySelector(".raiz") as HTMLElement; }
  private $(sel: string): HTMLElement | null { return this.sr.querySelector(sel); }
  private emitir(nome: string, detail: unknown = {}) { this.dispatchEvent(new CustomEvent(nome, { detail, bubbles: true, composed: true })); }

  private montar() {
    this.montado = true;
    this.t.definir(this.getAttribute("lang") || escolherIdioma(null));
    this.sr.innerHTML = `<style>${ESTILOS}</style><div class="raiz" data-ecra="lista"></div>`;
    this.aplicarAparencia();
    this.ligarEventos();
    this.obs = new ResizeObserver(() => this.medir());
    this.obs.observe(this); this.obs.observe(this.raiz);
    this.mediaQuery = matchMedia?.("(prefers-color-scheme: light)") ?? null;
    this.mediaQuery?.addEventListener?.("change", () => this.aplicarAparencia());
    window.addEventListener("online", () => this.renderFaixas());
    window.addEventListener("offline", () => this.renderFaixas());
    window.addEventListener("popstate", (e) => this.aoVoltar(e));
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && this.aberta) this.marcarLidaAberta(); });
    window.visualViewport?.addEventListener("resize", () => this.ajustarTeclado());
    this.renderTudo();
  }

  private medir() {
    const w = (this.modo() === "bolha" ? this.raiz.getBoundingClientRect().width : this.getBoundingClientRect().width) || window.innerWidth;
    const l = w < 768 ? "estreita" : w < 1024 ? "media" : w < 1280 ? "larga" : "muito-larga";
    if (l !== this.largura) { this.largura = l; this.raiz.dataset.largura = l; this.renderTudo(); }
    this.raiz.dataset.largura = l;
  }

  private ajustarTeclado() {
    const vv = window.visualViewport; if (!vv || this.largura !== "estreita") return;
    const r = this.getBoundingClientRect();
    if (Math.abs(r.height - window.innerHeight) < 4) this.raiz.style.height = `${vv.height}px`; else this.raiz.style.height = "";
  }

  private aplicarAparencia() {
    const r = this.raiz; if (!r) return;
    let tema = (this.atr("tema", "theme") || this.defs.tema || "sistema").toLowerCase();
    if (tema === "light") tema = "claro"; if (tema === "dark") tema = "escuro"; if (tema === "system") tema = "sistema";
    if (tema === "sistema") tema = this.mediaQuery?.matches ? "claro" : "escuro";
    r.dataset.tema = tema;
    r.dataset.densidade = this.getAttribute("densidade") || "normal";
    r.dataset.letra = this.getAttribute("letra") || this.defs.letra;
    const cor = this.getAttribute("cor");
    if (cor && /^#[0-9a-f]{3,8}$|^rgb|^hsl/i.test(cor)) r.style.setProperty("--zt-primary", cor); else r.style.removeProperty("--zt-primary");
    this.toggleAttribute("data-bolha", this.modo() === "bolha");
  }
  private modo() { const m = (this.atr("modo", "mode") || "").toLowerCase(); return m === "bubble" || m === "bolha" ? "bolha" : "completo"; }

  private async iniciar() {
    if (this.iniciado || !this.isConnected) return;
    const demo = this.hasAttribute("demo") && this.getAttribute("demo") !== "false";
    const sessaoUrl = this.atr("sessao-url", "session-endpoint", "data-sessao-url");
    if (!demo && !sessaoUrl && !this._obterSessao) { this.erroArranque = "Falta o atributo sessao-url (ou a propriedade obterSessao). Veja https://z.titusone.pt/caixa"; this.aCarregarLista = false; this.renderTudo(); return; }
    this.iniciado = true; this.sessaoTerminou = false; this.erroArranque = null;
    this.api = demo ? new ApiDemo() : new ApiZt({
      apiUrl: this.atr("api-url") || undefined, instancia: this.atr("instancia", "instance") || undefined, sessaoUrl: sessaoUrl || undefined,
      obterSessao: this._obterSessao ?? undefined, aoTerminarSessao: () => { this.sessaoTerminou = true; this.emitir("zt:sessao-expirada"); this.renderTudo(); },
    });
    this.aCarregarLista = true; this.renderTudo();
    try {
      await this.api.iniciar();
      const [, ag, et, rr, sa] = await Promise.allSettled([
        this.carregarLista(true),
        this.api.agentes(), this.api.etiquetas(), this.api.respostasRapidas(), this.api.saude(),
        this.api.capacidades().then((c) => this.lerCapacidades(c)).catch(() => { if (!this.api?.demo) this.indisponiveis.add("snooze"); }),
      ]);
      if (ag.status === "fulfilled") { this.agentes = ag.value; for (const c of this.conversas.values()) this.fixarNomes(c); } else this.indisponivel("assignment", ag.reason);
      if (et.status === "fulfilled") this.etiquetas = et.value; else this.indisponivel("labels", et.reason);
      if (rr.status === "fulfilled") this.respostas = rr.value; else this.indisponivel("quick-replies", rr.reason);
      if (sa.status === "fulfilled") this.numeroLigado = sa.value.connected;
      this.relogioPresencas = setInterval(() => this.limparPresencas(), 10_000);
      this.fecharEventos = this.api.eventos((e) => this.aoEvento(e), (s) => { this.ligacao = s; this.renderFaixas(); this.emitir("zt:estado-ligacao", { estado: s }); });
      this.emitir("zt:pronta", { agente: this.api.agente(), versao: VERSAO, demo: this.api.demo });
    } catch (e) {
      const err = e as ErroApi;
      if (err.status === 401 || err.code?.startsWith("SESSION")) { this.sessaoTerminou = true; this.emitir("zt:sessao-expirada"); }
      else this.erroArranque = err.message || this.t.t("erroGenerico");
      this.emitir("zt:erro", { code: err.code, message: err.message });
      this.iniciado = false;
    }
    this.aCarregarLista = false;
    this.renderTudo();
  }

  private relogioPresencas: ReturnType<typeof setInterval> | null = null;
  private limparPresencas() {
    const agora = Date.now(); let mudou = false;
    for (const [k, v] of this.presencas) if (v.ate < agora) { this.presencas.delete(k); mudou = true; }
    for (const [k, v] of this.atividades) if (v.ate < agora) { this.atividades.delete(k); mudou = true; }
    if (mudou) { this.agendarLista(); if (this.aberta) this.renderCabecalho(); }
  }
  private async parar() {
    if (this.relogioPresencas) clearInterval(this.relogioPresencas);
    this.fecharEventos?.(); this.fecharEventos = null;
    this.pararGravacao(true);
    this.audio?.pause();
    await this.api?.terminar().catch(() => undefined);
    this.api = null; this.iniciado = false;
    this.conversas.clear(); this.msgs.clear(); this.aberta = null;
  }

  private lerCapacidades(c: Set<string>) {
    // A API diz o que o motor NÃO permite («!»); isso não aparece na caixa. Nomes do contrato → funções da caixa.
    const mapa: Record<string, string[]> = {
      "messages.forward": ["forward"], "messages.edit": ["edit"], "messages.delete": ["delete"], "messages.reaction": ["reactions"], "messages.pin": ["pin"],
      "messages.polls": ["polls"], "messages.star": ["star"], "messages.played_receipt": ["played"], "contacts.block": ["block"], "contacts.report": ["report"],
      "crm.notes": ["internal-notes"], "crm.assignment": ["assignment"], "chats.modify": ["mute", "clear", "delete-chat", "chat-manage"],
      "presence.subscribe": ["presence-subscribe"], "business_note.write": ["business-note"], "messages.send_types_extended": [],
    };
    for (const x of c) if (x.startsWith("!")) { const n = x.slice(1); this.indisponiveis.add(n); for (const f of mapa[n] ?? []) this.indisponiveis.add(f); }
    // «Adiar» só com um servidor que tenha o estado snoozed (crm.snooze); a demonstração tem sempre.
    if (!this.api?.demo && !c.has("crm.snooze")) this.indisponiveis.add("snooze");
    // Favoritas no servidor: as que estavam guardadas só neste browser passam para lá (uma vez) e deixam de ficar no browser.
    if (this.favServidor()) {
      const loc = this.favoritasLocais();
      for (const id of loc) { const cv = this.conversas.get(id); if (cv) cv.starred = true; void this.api?.alterarConversa(id, { starred: true }).catch(() => undefined); }
      if (loc.size) { try { localStorage.removeItem(this.chaveFav()); } catch { /* sem armazenamento */ } this.agendarLista(); }
    }
  }
  private favServidor(): boolean { return (this.api as ApiZt | null)?.favoritasNoServidor === true; }
  private indisponivel(f: string, e?: unknown) {
    const s = (e as ErroApi | undefined)?.status;
    if (s === undefined || [404, 405, 501].includes(s) || (e as ErroApi)?.code === "CAPABILITY_UNAVAILABLE") this.indisponiveis.add(f);
  }
  /** Funções: as que o atributo `funcoes` desliga (`-polls`) ou a API diz não haver não aparecem (nada de botões mortos). */
  private pode(f: string): boolean {
    const lista = (this.atr("funcoes", "features") || "").split(/[\s,]+/).filter(Boolean);
    if (lista.includes(`-${f}`)) return false;
    if (this.indisponiveis.has(f)) return false;
    const papel = this.api?.agente()?.role ?? "agent";
    if (f === "enviar") return papel !== "viewer";
    if (f === "atribuir-outros") return papel === "supervisor" || papel === "admin";
    return true;
  }

  // ------------------------------------------------------------------ dados

  private async carregarLista(inicio = false, arquivadas = false) {
    if (!this.api) return;
    const p = await this.api.conversas({ cursor: inicio ? null : this.cursorLista, archived: arquivadas ? true : undefined, limit: 50 });
    for (const c of p.items) this.conversas.set(c.id, this.fixarNomes({ ...this.conversas.get(c.id), ...c }));
    if (!arquivadas) this.cursorLista = p.nextCursor ?? null;
    this.agendarLista();
  }

  private async carregarMensagens(chatId: string, antigas = false) {
    if (!this.api) return;
    const cur = antigas ? this.cursoresMsgs.get(chatId) : null;
    if (antigas && !cur) return;
    const p = await this.api.mensagens(chatId, { cursor: cur, limit: 50 });
    for (const m of p.items) this.guardarMsg(m, false);
    const l = this.msgs.get(chatId); if (l) this.ordenar(l); else this.msgs.set(chatId, []);
    this.cursoresMsgs.set(chatId, p.nextCursor ?? null);
  }

  /** O contrato manda o responsável só com o id: o nome vem de GET /agents. */
  private agentePorId(id: string): Agente { const a = this.agentes.find((x) => x.id === id); return a ? { id: a.id, name: a.name, role: a.role } : { id, name: id }; }
  private fixarNomes(c: Conversa): Conversa {
    if (c.assignee && (!c.assignee.name || c.assignee.name === c.assignee.id)) c.assignee = this.agentePorId(c.assignee.id);
    if (!this.favServidor() && this.favoritasLocais().has(c.id)) c.starred = true;
    return c;
  }
  private chaveFav() { return `zt-caixa:fav:${(this.api as ApiZt | null)?.instancia ?? "demo"}`; }
  private favoritasLocais(): Set<string> { try { return new Set(JSON.parse(localStorage.getItem(this.chaveFav()) || "[]")); } catch { return new Set(); } }
  private guardarFavorita(id: string, sim: boolean) { const f = this.favoritasLocais(); if (sim) f.add(id); else f.delete(id); try { localStorage.setItem(this.chaveFav(), JSON.stringify([...f])); } catch { /* */ } }

  private ordenar(l: Mensagem[]) { l.sort((a, b) => (Date.parse(a.timestamp) - Date.parse(b.timestamp)) || ((a.seq ?? 0) - (b.seq ?? 0))); }

  private guardarMsg(m: Mensagem, ordenar = true): Mensagem {
    let l = this.msgs.get(m.chatId);
    if (!l) { l = []; this.msgs.set(m.chatId, l); }
    const i = l.findIndex((x) => x.id === m.id || (!!m.clientId && (x.clientId === m.clientId || x.id === m.clientId)));
    if (i >= 0) {
      const velha = l[i];
      l[i] = { ...velha, ...m, clientId: velha.clientId ?? m.clientId, reactions: m.reactions ?? velha.reactions, media: m.media ?? velha.media, agent: m.agent ?? velha.agent,
        status: ordemEstado(velha.status) > ordemEstado(m.status) && velha.status !== "falhou" ? velha.status : m.status };
      return l[i];
    }
    l.push(m);
    if (ordenar) this.ordenar(l);
    return m;
  }
  private acharMsg(id: string): Mensagem | undefined {
    for (const l of this.msgs.values()) { const m = l.find((x) => x.id === id || x.clientId === id); if (m) return m; }
    return undefined;
  }

  // ------------------------------------------------------------------ eventos em tempo real

  private async aoEvento(e: Evento) {
    const d = e.data ?? {};
    const tipo = e.type;
    try {
      switch (tipo) {
        case "message.received": case "message.sent": {
          const raw = d.message ?? (d.chatId && d.type ? d : null);
          let m = raw ? normalizarMensagem(raw) : null;
          if (!m && d.messageId && this.api) m = await this.api.mensagem(String(d.messageId)).catch(() => null);
          if (!m) { void this.carregarLista(true); return; }
          if (d.clientId) m.clientId = String(d.clientId);
          if (tipo === "message.sent" && m.status === "pendente") m.status = "enviada";
          m.seq = e.sequence;
          this.chegouMensagem(m, tipo === "message.received" && !m.fromMe);
          break;
        }
        case "message.status": {
          const ids = (Array.isArray(d.ids) ? d.ids : [d.messageId]).map(String);
          const st = normalizarMensagem({ status: d.status, fromMe: true }).status;
          for (const id of ids) {
            const m = this.acharMsg(id);
            if (m && ordemEstado(st) >= ordemEstado(m.status)) m.status = st;
            for (const c of this.conversas.values()) if (c.lastMessage?.id === id && ordemEstado(st) >= ordemEstado(c.lastMessage.status ?? "enviada")) c.lastMessage.status = st;
          }
          this.renderMensagensSeAberta(ids); this.agendarLista();
          break;
        }
        case "message.failed": {
          const m = this.acharMsg(String(d.messageId ?? d.id ?? "")) ?? (d.clientId ? this.acharMsg(String(d.clientId)) : undefined);
          if (m) { m.status = "falhou"; m.erro = String(d.error ?? d.reason ?? ""); }
          this.renderMensagensSeAberta();
          break;
        }
        case "message.edited": case "message.deleted": case "message.reaction_updated": case "message.pinned": case "poll.vote_updated": {
          const id = String(d.messageId ?? (d.message as { id?: string } | undefined)?.id ?? "");
          let m = this.acharMsg(id);
          if (tipo === "message.deleted" && d.for === "me" && m) { const l = this.msgs.get(m.chatId)!; l.splice(l.indexOf(m), 1); }
          else if (d.message) m = this.guardarMsg(normalizarMensagem(d.message));
          else if (m) {
            if (tipo === "message.deleted") { m.deleted = true; m.text = null; m.media = null; }
            if (tipo === "message.pinned") m.pinned = d.pinned !== false;
            if (tipo === "message.reaction_updated") {
              if (Array.isArray(d.reactions)) m.reactions = normalizarMensagem({ reactions: d.reactions }).reactions;
              else if (this.api?.reacoes) { const r = await this.api.reacoes(id).catch(() => null); if (r) m.reactions = r; }
            }
            if (tipo === "poll.vote_updated") { if (d.poll) m.poll = d.poll as Mensagem["poll"]; else if (this.api?.sondagem) { const sp = await this.api.sondagem(id).catch(() => null); if (sp) m.poll = sp; } }
            if (tipo === "message.edited" && this.api) { const f = await this.api.mensagem(id).catch(() => null); if (f) Object.assign(m, { text: f.text, edited: true }); }
          }
          if (m) { const c = this.conversas.get(m.chatId); if (c?.lastMessage?.id === m.id) c.lastMessage = { ...m }; }
          this.renderMensagensSeAberta(); this.agendarLista();
          break;
        }
        case "chat.created": case "chat.updated": case "chat.assigned": case "chat.status_changed": case "chat.resolved": case "chat.reopened": {
          const cid = String(d.chatId ?? (d.chat as { id?: string } | undefined)?.id ?? "");
          const atual = this.conversas.get(cid);
          if (d.chat) { const c = this.fixarNomes(normalizarConversa(d.chat)); this.conversas.set(c.id, { ...atual, ...c }); }
          else if (atual && tipo === "chat.updated" && d.changes && typeof d.changes === "object") {
            const ch = d.changes as Record<string, unknown>;
            if (typeof ch.archived === "boolean") atual.archived = ch.archived;
            if (typeof ch.pinned === "boolean") atual.pinned = ch.pinned;
            if ("mutedUntil" in ch) atual.mutedUntil = ch.mutedUntil === null ? null : Number(ch.mutedUntil);
            if (typeof ch.unread === "number") atual.unread = ch.unread;
            if (typeof ch.markedUnread === "boolean") atual.markedUnread = ch.markedUnread;
            if (typeof ch.name === "string") atual.name = ch.name;
            if (typeof ch.favorite === "boolean") atual.starred = ch.favorite;
            if (ch.cleared) { this.msgs.set(cid, []); atual.lastMessage = null; if (cid === this.aberta) this.renderMensagens("manter"); }
          } else if (atual && (tipo === "chat.assigned" || tipo === "chat.status_changed")) {
            if (tipo === "chat.assigned" && "assignee" in d) atual.assignee = d.assignee ? this.agentePorId(String(typeof d.assignee === "object" ? (d.assignee as { id?: string }).id : d.assignee)) : null;
            if (d.status) atual.status = String(d.status) as EstadoConversa;
            if ("snoozeUntil" in d || d.status) atual.snoozedUntil = atual.status === "snoozed" && d.snoozeUntil ? String(d.snoozeUntil) : null;
            if (d.revision !== undefined) atual.version = d.revision as number;
          } else if (atual && (tipo === "chat.resolved" || tipo === "chat.reopened")) {
            atual.status = tipo === "chat.resolved" ? "resolved" : "open";
            if (d.revision !== undefined) atual.version = d.revision as number;
          } else if (cid && this.api) { const c = await this.api.conversa(cid).catch(() => null); if (c) this.conversas.set(c.id, this.fixarNomes({ ...atual, ...c })); }
          // A conversa aberta e à vista fica lida (o servidor ainda não sabia).
          if (this.aberta && this.aberta === String(d.chatId ?? (d.chat as { id?: string } | undefined)?.id) && this.estaNoFundo()) this.marcarLidaAberta();
          this.agendarLista(); if (this.aberta) this.renderCabecalho();
          if (this.painel === "contacto") this.renderPainel();
          if (String(d.chatId ?? (d.chat as { id?: string } | undefined)?.id) === this.aberta) this.renderCompositor();
          break;
        }
        case "chat.deleted": {
          const id = String(d.chatId ?? d.id ?? ""); this.conversas.delete(id);
          if (this.aberta === id) this.fecharConversa();
          this.agendarLista(); break;
        }
        case "note.created": {
          const n = d.note as NotaInterna | undefined;
          if (!n) {
            const cid = String(d.chatId ?? ""); if (!cid || !this.api || d.target === "contact") break;
            const l = await this.api.notas(cid).catch(() => null); if (!l) break;
            this.notas.set(cid, l); this.juntarNotas(cid); if (this.painel === "contacto") this.renderPainel();
            break;
          }
          const l = this.notas.get(n.chatId) ?? []; if (!l.some((x) => x.id === n.id)) l.push(n); this.notas.set(n.chatId, l);
          this.guardarMsg({ id: n.id, chatId: n.chatId, fromMe: true, type: "note", internal: true, text: n.text, reactions: [], status: "enviada", timestamp: n.createdAt, agent: { id: n.author.id, name: n.author.name } });
          this.renderMensagensSeAberta(); if (this.painel === "contacto") this.renderPainel();
          break;
        }
        case "note.deleted": {
          const cid = String(d.chatId); this.notas.set(cid, (this.notas.get(cid) ?? []).filter((x) => x.id !== d.noteId));
          const l = this.msgs.get(cid); if (l) this.msgs.set(cid, l.filter((x) => x.id !== d.noteId));
          this.renderMensagensSeAberta(); if (this.painel === "contacto") this.renderPainel();
          break;
        }
        case "presence.updated": {
          const cid = String(d.chatId ?? d.phone ?? "");
          const bruto = String(d.state ?? d.status ?? "");
          const st = ({ composing: "typing", typing: "typing", recording: "recording", available: "online", online: "online", unavailable: "offline", offline: "offline", paused: "online" } as Record<string, string>)[bruto] ?? bruto;
          const ls = d.lastSeen ? (typeof d.lastSeen === "number" ? new Date(Number(d.lastSeen) * (Number(d.lastSeen) < 1e12 ? 1000 : 1)).toISOString() : String(d.lastSeen)) : null;
          this.presencas.set(cid, { state: st, lastSeen: ls, ate: Date.now() + (st === "typing" || st === "recording" ? 25_000 : 3600_000) });
          this.agendarLista(); if (cid === this.aberta) this.renderCabecalho();
          break;
        }
        case "agent.activity": {
          const ag = (d.agent ?? { id: d.agentId, name: d.agentName }) as { id?: string; name?: string };
          if (ag.id === this.api?.agente()?.id) break;
          const cid = String(d.chatId ?? "");
          const at = String(d.activity ?? d.state ?? "");
          if (at === "idle") this.atividades.delete(cid);
          else this.atividades.set(cid, { nome: ag.name || this.agentePorId(String(ag.id ?? "")).name, atividade: at, ate: Date.now() + 60_000 });
          if (cid === this.aberta) this.renderCabecalho();
          break;
        }
        case "message.starred": { const m = this.acharMsg(String(d.messageId ?? "")); if (m) { m.starred = d.starred !== false; this.renderMensagensSeAberta([m.id]); } break; }
        case "blocklist.updated": {
          const ids = (Array.isArray(d.chatIds) ? d.chatIds : []).map(String);
          if (d.action === "set") for (const c of this.conversas.values()) c.blocked = ids.includes(c.id);
          else for (const id of ids) { const c = this.conversas.get(id); if (c) c.blocked = d.action === "block"; }
          if (this.aberta) this.renderCompositor();
          break;
        }
        case "instance.connected": this.numeroLigado = true; this.renderFaixas(); break;
        case "instance.disconnected": this.numeroLigado = false; this.renderFaixas(); break;
        case "instance.state_changed": this.numeroLigado = String(d.state ?? "connected") === "connected" || d.connected === true; this.renderFaixas(); break;
        case "limits.updated": break;
        case "contact.opted_out": case "contact.opted_in": {
          const c = this.conversas.get(String(d.chatId ?? d.phone ?? d.contactId ?? "")); if (c) { c.optedOut = tipo === "contact.opted_out"; if (c.id === this.aberta) this.renderCompositor(); }
          break;
        }
        case "zt.reconciliar": {
          await this.carregarLista(true);
          if (this.aberta) { await this.carregarMensagens(this.aberta); this.renderMensagens(); }
          break;
        }
        default: break;
      }
    } catch { /* um evento estragado não pode parar a caixa */ }
  }

  private chegouMensagem(m: Mensagem, recebida: boolean) {
    const guardada = this.guardarMsg(m);
    const c = this.conversas.get(m.chatId);
    if (!c) { void this.api?.conversa(m.chatId).then((x) => { this.conversas.set(x.id, x); this.agendarLista(); }).catch(() => undefined); }
    else {
      if (!c.lastMessageAt || Date.parse(m.timestamp) >= Date.parse(c.lastMessageAt)) { c.lastMessage = { ...guardada }; c.lastMessageAt = m.timestamp; }
      if (recebida) {
        const aVer = this.aberta === m.chatId && document.visibilityState === "visible" && this.estaNoFundo();
        if (!aVer) c.unread = (c.unread || 0) + 1;
        if (c.status === "resolved") c.status = "open";
        if (c.archived && !(c.mutedUntil)) c.archived = false;
      }
      this.presencas.delete(m.chatId);
    }
    if (this.aberta === m.chatId) {
      const noFundo = this.estaNoFundo();
      this.renderMensagens(noFundo || m.fromMe ? "fim" : "manter");
      if (!noFundo && recebida) { this.novasAbaixo++; this.renderIrFim(); }
      if (recebida) { this.marcarLidaAberta(); this.anunciar(this.t.t("novaMensagemDe", { nome: c ? nomeConversa(c) : m.chatId, texto: textoSimples(m.text ?? "", 80) })); }
    }
    if (recebida) { this.notificar(m, c); this.emitir("zt:mensagem", { chatId: m.chatId, mensagem: m }); }
    this.agendarLista();
  }

  // ------------------------------------------------------------------ render geral

  private renderTudo() {
    if (!this.montado) return;
    const r = this.raiz;
    r.dataset.largura = this.largura;
    r.dataset.ecra = this.ecra;
    const t = this.t;
    if (this.modo() === "bolha") r.classList.toggle("fechada", !this.bolhaAberta);
    const total = this.totalPorLer();
    const tinhaFoco = !!this.sr.activeElement;
    r.innerHTML = `
      ${this.largura === "larga" || this.largura === "muito-larga" ? `<nav class="trilho" aria-label="${ea(t.t("menu"))}">
        <button class="bt" data-a="trilho-conversas" aria-label="${ea(t.t("conversas"))}" aria-current="true">${icone("conversas")}${total ? `<span class="cont">${total > 99 ? "99+" : total}</span>` : ""}</button>
        <div class="fim">
          <button class="bt" data-a="definicoes" aria-label="${ea(t.t("definicoes"))}">${icone("definicoes")}</button>
          <button class="bt" data-a="perfil" aria-label="${ea(t.t("perfil"))}">${avatar(this.api?.agente()?.name ?? "", { tam: "ap", id: this.api?.agente()?.id })}</button>
        </div></nav>` : ""}
      <section class="col-lista" aria-label="${ea(t.t("conversas"))}"></section>
      <main class="col-conversa" aria-label="${ea(this.aberta ? nomeConversa(this.conversas.get(this.aberta) ?? { id: this.aberta } as Conversa) : t.t("nenhumaConversaSelecionada"))}"></main>
      ${this.painel ? `<aside class="col-painel"></aside>` : ""}
      <div class="camada"></div>
      <div class="sr" aria-live="polite" data-anunciador></div>`;
    this.renderColunaLista();
    this.renderColunaConversa();
    if (this.painel) this.renderPainel();
    if (this.modo() === "bolha") this.renderBolha();
    // Não perder o foco do teclado quando a caixa se redesenha.
    if (tinhaFoco && !this.sr.activeElement) {
      const alvo = (this.largura !== "estreita" ? this.$("[data-texto]") : null) ?? (this.aberta ? this.$("[data-a=fechar-conversa]") : null) ?? this.$("[data-pesquisa]");
      (alvo as HTMLElement | null)?.focus({ preventScroll: true });
    }
  }

  private renderBolha() {
    let b = this.sr.querySelector(".bolha-btn") as HTMLElement | null;
    if (!b) { b = document.createElement("button"); b.className = "bolha-btn"; b.dataset.a = "bolha"; this.sr.appendChild(b); }
    const total = this.totalPorLer();
    b.setAttribute("aria-label", this.t.t("conversas")); b.setAttribute("aria-expanded", String(this.bolhaAberta));
    b.innerHTML = `${icone(this.bolhaAberta ? "fechar" : "conversas", "g")}${total ? `<span class="cont">${total}</span>` : ""}`;
  }

  private totalPorLer(): number {
    let n = 0; for (const c of this.conversas.values()) if (!c.archived && !(c.mutedUntil) && (c.unread > 0 || c.markedUnread)) n += Math.max(1, c.unread);
    return n;
  }

  private agendarLista() {
    if (this.quadroPendente) return;
    this.quadroPendente = requestAnimationFrame(() => {
      this.quadroPendente = 0;
      this.renderLista();
      const total = this.totalPorLer();
      const tb = this.$(".trilho .bt[data-a=trilho-conversas]");
      if (tb) tb.innerHTML = `${icone("conversas")}${total ? `<span class="cont">${total > 99 ? "99+" : total}</span>` : ""}`;
      if (this.modo() === "bolha") this.renderBolha();
      if (total !== this._ultimoTotal) { this._ultimoTotal = total; this.emitir("zt:nao-lidas", { total }); }
    });
  }
  private _ultimoTotal = -1;

  // ------------------------------------------------------------------ coluna da lista

  private renderColunaLista() {
    const col = this.$(".col-lista"); if (!col) return;
    const t = this.t;
    const titulo = this.atr("titulo") || t.t("conversas");
    const logo = this.getAttribute("logo");
    col.innerHTML = `
      <header class="cab">
        ${logo ? `<img class="logo" src="${ea(logo)}" alt="">` : ""}<h2>${esc(titulo)}</h2>
        ${this.pode("enviar") ? `<button class="bti" data-a="nova" aria-label="${ea(t.t("novaConversa"))}" title="${ea(t.t("novaConversa"))} (Ctrl+Alt+N)">${icone("nova")}</button>` : ""}
        <button class="bti" data-a="menu-lista" aria-haspopup="menu" aria-label="${ea(t.t("menu"))}">${icone("menu")}</button>
      </header>
      <div data-faixas></div>
      <div data-mini></div>
      <div class="pesq"><label>${icone("pesquisa", "p")}<span class="sr">${esc(t.t("pesquisar"))}</span>
        <input type="search" data-pesquisa placeholder="${ea(t.t("pesquisarOuComecar"))}" value="${ea(this.pesquisa)}" aria-describedby="zt-dica-lista" autocomplete="off" spellcheck="false"></label>
        <span class="sr" id="zt-dica-lista">${esc(t.t("soTeclado"))}</span></div>
      <div class="pastilhas" role="toolbar" aria-label="Filtros" data-pastilhas></div>
      <div class="lista-sc" data-lista-sc></div>
      ${this.sobreLista === "nova" ? `<div class="sobre" data-sobre></div>` : ""}`;
    this.renderFaixas();
    this.renderPastilhas();
    this.renderLista();
    this.renderMini();
    if (this.sobreLista === "nova") this.renderNova();
  }

  private renderFaixas() {
    const f = this.$("[data-faixas]"); if (!f) return;
    const t = this.t; let h = "";
    if (this.erroArranque) h += `<div class="faixa erro" role="alert">${icone("alerta")}<span>${esc(this.erroArranque)}</span></div>`;
    if (typeof navigator !== "undefined" && navigator.onLine === false) h += `<div class="faixa" role="status">${icone("alerta")}<span>${esc(t.t("semLigacaoPc"))}</span></div>`;
    else if (!this.numeroLigado) h += `<div class="faixa" role="status">${icone("telemovel")}<span>${esc(t.t("telemovelSemLigacao"))}</span></div>`;
    if (this.iniciado && this.ligacao === "a-ligar" || this.aCarregarLista) h += `<div class="progresso" role="progressbar" aria-label="${ea(t.t("aLigar"))}"></div>`;
    f.innerHTML = h;
  }

  private renderMini() {
    const el = this.$("[data-mini]"); if (!el) return;
    const a = this.aTocar;
    if (!a || a.chatId === this.aberta || !a.aTocar) { el.innerHTML = ""; return; }
    const c = this.conversas.get(a.chatId);
    el.innerHTML = `<div class="mini-tocar">${icone("micro", "p")}<span class="tx">${esc(c ? nomeConversa(c) : "")}</span><button class="bti" data-a="tocar" data-id="${ea(a.id)}" aria-label="${ea(this.t.t("pausar"))}">${icone("pausa", "p")}</button></div>`;
  }

  private renderPastilhas() {
    const el = this.$("[data-pastilhas]"); if (!el) return;
    const t = this.t;
    const p = (id: string, texto: string, extra = "") => `<button class="pastilha" data-a="filtro" data-f="${ea(id)}" aria-pressed="${this.filtro === id}">${extra}${esc(texto)}</button>`;
    let h = p("todas", t.t("todas")) + p("nao-lidas", t.t("naoLidasFiltro")) + p("favoritas", t.t("favoritas")) + p("grupos", t.t("grupos"));
    if (this.pode("assignment")) h += `<span class="sep-pastilhas" aria-hidden="true"></span>` + p("minhas", t.t("minhas")) + p("sem", t.t("semAtribuicao")) + p("pendentes", t.t("pendentes")) + p("resolvidas", t.t("resolvidas"));
    if (this.pode("labels")) for (const e of this.etiquetas) h += p(`lb:${e.id}`, e.name, `<span class="pt" style="background:${ea(e.color)}"></span>`);
    el.innerHTML = h;
  }

  private visiveis(arquivadas = this.verArquivadas): Conversa[] {
    const eu = this.api?.agente()?.id;
    const f = this.filtro;
    let l = [...this.conversas.values()].filter((c) => !!c.archived === arquivadas);
    if (f === "nao-lidas") l = l.filter((c) => c.unread > 0 || c.markedUnread || c.id === this.aberta);
    else if (f === "favoritas") l = l.filter((c) => c.starred);
    else if (f === "grupos") l = l.filter((c) => c.kind === "group");
    else if (f === "minhas") l = l.filter((c) => c.assignee?.id === eu);
    else if (f === "sem") l = l.filter((c) => !c.assignee);
    else if (f === "pendentes") l = l.filter((c) => c.status === "pending");
    else if (f === "resolvidas") l = l.filter((c) => c.status === "resolved");
    else if (f.startsWith("lb:")) l = l.filter((c) => c.labels?.includes(f.slice(3)));
    if (this.pesquisa) {
      const q = norm(this.pesquisa), dig = this.pesquisa.replace(/\D/g, "");
      l = l.filter((c) => norm(nomeConversa(c)).includes(q) || (dig.length >= 3 && (c.phone ?? c.id).includes(dig)));
    }
    l.sort((a, b) => (Number(!!b.pinned) - Number(!!a.pinned)) || ((Date.parse(b.lastMessageAt ?? "") || 0) - (Date.parse(a.lastMessageAt ?? "") || 0)));
    return l;
  }

  private renderLista() {
    const sc = this.$("[data-lista-sc]"); if (!sc) return;
    const t = this.t;
    const focado = this.sr.activeElement as HTMLElement | null;
    const focoId = focado?.closest?.("[data-lista-sc]") ? focado.dataset.id : null;
    const focoA = focado?.dataset?.a;
    const topo = sc.scrollTop;
    let h = "";
    if (this.verArquivadas) h += `<div class="cab" style="height:52px;flex-basis:52px;border:0"><button class="bti" data-a="sair-arquivadas" aria-label="${ea(t.t("voltar"))}">${icone("voltar")}</button><h2 style="font-size:1.1em">${esc(t.t("arquivadas"))}</h2></div>`;
    else {
      const arq = [...this.conversas.values()].filter((c) => c.archived);
      const porLerArq = arq.filter((c) => c.unread > 0).length;
      if (arq.length && !this.pesquisa) h += `<button class="linha-arq" data-a="ver-arquivadas">${icone("arquivo")}<span>${esc(t.t("arquivadas"))}</span>${porLerArq ? `<span class="n">${porLerArq}</span>` : ""}</button>`;
    }
    if (this.aCarregarLista && !this.conversas.size) {
      h += Array.from({ length: 7 }, () => `<div class="esq" aria-hidden="true"><i style="width:49px;height:49px;border-radius:50%"></i><span style="flex:1;display:grid;gap:8px"><i style="height:12px;width:55%"></i><i style="height:10px;width:80%"></i></span></div>`).join("");
    } else {
      const l = this.visiveis();
      if (this.pesquisa && (l.length || this.resultadosMsg.length)) h += `<div class="tit-bloco">${esc(t.t("conversasPesquisa"))}</div>`;
      h += `<ul class="lista" role="list">${l.map((c) => this.htmlLinha(c)).join("")}</ul>`;
      if (!l.length && !this.pesquisa) h += `<div class="vazio">${esc(t.t("semConversas"))}${this.pode("enviar") ? `<div><button class="btp" data-a="nova">${icone("nova", "p")}${esc(t.t("novaConversa"))}</button></div>` : ""}</div>`;
      if (this.pesquisa) {
        if (this.resultadosMsg.length) h += `<div class="tit-bloco">${esc(t.t("mensagensPesquisa"))}</div>` + this.resultadosMsg.map((m) => this.htmlResultado(m, this.pesquisa)).join("");
        if (!l.length && !this.resultadosMsg.length) h += `<div class="vazio">${esc(t.t("semResultados"))}</div>`;
      }
    }
    h += `<a class="rodape-zt" href="${LIGACAO_ZT}" target="_blank" rel="noopener">${MARCA_ZT}${esc(t.t("poweredBy"))}</a>`;
    sc.innerHTML = h;
    sc.scrollTop = topo;
    if (focoId || focoA) {
      const alvo = (focoId ? sc.querySelector(`[data-id="${CSS_escape(focoId)}"][data-a="${focoA ?? "abrir"}"]`) : sc.querySelector(`[data-a="${focoA}"]`)) as HTMLElement | null;
      alvo?.focus({ preventScroll: true });
    }
  }

  private htmlLinha(c: Conversa): string {
    const t = this.t;
    const nome = nomeConversa(c);
    const pres = this.presencas.get(c.id);
    const aEscrever = pres && pres.ate > Date.now() && (pres.state === "typing" || pres.state === "recording");
    const rasc = c.id !== this.aberta ? this.lerRascunho(c.id) : "";
    let pv: string;
    if (aEscrever) pv = `<span class="verde">${esc(pres!.state === "recording" ? t.t("aGravar") : t.t("aEscrever"))}</span>`;
    else if (rasc) pv = `<span class="rasc">${esc(t.t("rascunho"))}</span> ${esc(textoSimples(rasc, 80))}`;
    else pv = previa(c.lastMessage, t, c.kind === "group");
    const porLer = c.unread > 0 || !!c.markedUnread;
    const silenciada = !!c.mutedUntil;
    const marcas: string[] = [];
    if (c.pinned) marcas.push(icone("pin"));
    if (silenciada) marcas.push(icone("mudo"));
    if (this.pode("labels")) for (const id of (c.labels ?? []).slice(0, 2)) { const e = this.etiquetas.find((x) => x.id === id); if (e) marcas.push(`<span class="etq-pt" style="background:${ea(e.color)}" title="${ea(e.name)}"></span>`); }
    if (c.assignee && this.pode("assignment")) marcas.push(`<span class="mini-ag" style="background:${corDe(c.assignee.id)}" title="${ea(c.assignee.name)}">${esc((c.assignee.name || "?").slice(0, 1).toUpperCase())}</span>`);
    if (c.unread > 0) marcas.push(`<span class="cont ${silenciada ? "cinza" : ""}">${c.unread > 99 ? "99+" : c.unread}</span>`);
    else if (c.markedUnread) marcas.push(`<span class="ponto"></span>`);
    const quando = t.quandoLista(c.lastMessageAt);
    const rot = [nome, porLer ? t.t("nPorLer", { n: Math.max(1, c.unread) }) : "", quando, c.pinned ? t.t("fixada") : "", silenciada ? t.t("silenciada") : "", aEscrever ? t.t("aEscrever") : ""].filter(Boolean).join(", ");
    return `<li><button class="linha ${porLer ? "porler" : ""}" data-a="abrir" data-id="${ea(c.id)}" aria-label="${ea(rot)}" ${c.id === this.aberta ? 'aria-current="true"' : ""}>
      ${avatar(nome, { url: c.pictureUrl, grupo: c.kind === "group", id: c.id })}
      <span class="corpo"><span class="l1"><span class="nome">${esc(nome)}</span><span class="hora">${esc(quando)}</span></span>
      <span class="l2"><span class="prev">${pv}</span><span class="marcas">${marcas.join("")}</span></span></span></button>
      <button class="seta-linha" data-a="menu-conversa" data-id="${ea(c.id)}" aria-haspopup="menu" aria-label="${ea(t.t("menu"))}: ${ea(nome)}">${icone("seta", "p")}</button></li>`;
  }

  private htmlResultado(m: Mensagem, q: string): string {
    const c = this.conversas.get(m.chatId);
    const tx = textoSimples(m.text ?? "", 200);
    const i = norm(tx).indexOf(norm(q));
    const ini = Math.max(0, i - 30);
    const pedaco = i >= 0 ? `${ini ? "…" : ""}${esc(tx.slice(ini, i))}<mark>${esc(tx.slice(i, i + q.length))}</mark>${esc(tx.slice(i + q.length, i + q.length + 80))}` : esc(tx);
    return `<button class="res-msg" data-a="abrir-msg" data-id="${ea(m.id)}" data-chat="${ea(m.chatId)}"><span class="l1"><b>${esc(c ? nomeConversa(c) : formatarNumero(m.chatId))}</b><span>${esc(this.t.quandoLista(m.timestamp))}</span></span><span class="tx">${m.fromMe ? `${esc(this.t.t("vocePrefixo"))} ` : ""}${pedaco}</span></button>`;
  }

  private pesquisar(q: string) {
    this.pesquisa = q;
    this.renderLista();
    if (this.temporizadorPesquisa) clearTimeout(this.temporizadorPesquisa);
    if (!q.trim()) { this.resultadosMsg = []; this.renderLista(); return; }
    this.temporizadorPesquisa = setTimeout(async () => {
      if (!this.api) return;
      const [cs, ms] = await Promise.allSettled([this.api.conversas({ q, limit: 30 }), this.api.pesquisar({ q, limit: 30 })]);
      if (this.pesquisa !== q) return;
      if (cs.status === "fulfilled") for (const c of cs.value.items) if (!this.conversas.has(c.id)) this.conversas.set(c.id, c);
      this.resultadosMsg = ms.status === "fulfilled" ? ms.value.items.filter((m) => !m.internal) : [];
      this.renderLista();
    }, 250);
  }

  // ------------------------------------------------------------------ nova conversa

  private renderNova() {
    const el = this.$("[data-sobre]"); if (!el) return;
    const t = this.t;
    el.innerHTML = `<header class="cab"><button class="bti" data-a="fechar-sobre" aria-label="${ea(t.t("voltar"))}">${icone("voltar")}</button><h2>${esc(t.t("novaConversa"))}</h2></header>
      <div class="pesq"><label>${icone("pesquisa", "p")}<input type="search" data-pesq-contactos placeholder="${ea(t.t("pesquisar"))}" aria-label="${ea(t.t("pesquisar"))}"></label></div>
      <div class="lista-sc">
        <div class="tit-bloco">${esc(t.t("escreverNumero"))}</div>
        <form class="form-num" data-form-num><input class="campo" data-num inputmode="tel" autocomplete="off" placeholder="${ea(t.t("numeroPh"))}" aria-label="${ea(t.t("numero"))}"><button class="btp" type="submit">${esc(t.t("abrir"))}</button></form>
        <div class="nota-peq" data-num-msg>${esc(t.t("avisoPrimeiro"))}</div>
        <div class="tit-bloco">${esc(t.t("contactos"))}</div><div data-contactos></div>
      </div>`;
    void this.listarContactos("");
    (el.querySelector("[data-pesq-contactos]") as HTMLInputElement)?.focus();
  }
  private async listarContactos(q: string) {
    const alvo = this.$("[data-contactos]"); if (!alvo || !this.api) return;
    const l = await this.api.contactos(q).catch(() => []);
    alvo.innerHTML = l.map((c) => `<button class="item" data-a="abrir-numero" data-num="${ea(c.phone ?? c.id)}">${avatar(c.name ?? c.phone ?? "", { url: c.pictureUrl, id: c.id, tam: "am" })}<span class="tx"><span>${esc(c.name ?? formatarNumero(c.phone ?? c.id))}</span><span class="sub" style="display:block">${esc(c.about ?? formatarNumero(c.phone ?? c.id))}</span></span></button>`).join("") || `<div class="vazio">${esc(this.t.t("semResultados"))}</div>`;
  }

  private async abrirPorNumero(n: string) {
    if (!this.api) return;
    const id = n.includes("@") ? n : n.replace(/\D+/g, "");
    if (this.conversas.has(id)) { this.sobreLista = null; this.renderColunaLista(); return this.abrir(id); }
    const msg = this.$("[data-num-msg]");
    if (msg) msg.textContent = this.t.t("aConfirmar");
    try {
      const r = n.includes("@") ? { exists: true, chatId: n } : await this.api.resolverNumero(id);
      if (!r.exists) { if (msg) { msg.textContent = this.t.t("naoEstaNoWhatsapp"); msg.setAttribute("role", "alert"); } else this.aviso(this.t.t("naoEstaNoWhatsapp")); return; }
      const cid = r.chatId || id;
      if (!this.conversas.has(cid)) {
        const c = await this.api.conversa(cid).catch(() => null);
        this.conversas.set(cid, c ?? { id: cid, name: (r as { name?: string | null }).name ?? null, phone: cid, kind: "direct", unread: 0, labels: [], assignee: null, status: "open" });
      }
      this.sobreLista = null; this.renderColunaLista();
      await this.abrir(cid);
    } catch (e) { this.erro(e); }
  }

  // ------------------------------------------------------------------ abrir / fechar conversa

  private async abrir(id: string, opcoes: { msg?: string; historico?: boolean } = {}) {
    if (!this.api) return;
    const anterior = this.aberta;
    if (anterior && anterior !== id) { this.guardarRascunho(); void this.api.atividade(anterior, "idle").catch(() => undefined); this.pararAEscrever(); }
    this.aberta = id; this.resposta = null; this.editando = null; this.selecao = null; this.modoNota = false; this.novasAbaixo = 0; this.fixadaIdx = 0;
    if (this.painel && this.painel !== "contacto") this.painel = null;
    const c = this.conversas.get(id);
    this.porLerAoAbrir = c && c.unread > 0 ? { chat: id, desde: "", n: c.unread } : null;
    if (this.largura === "estreita") { this.ecra = "conversa"; if (opcoes.historico !== false) this.empurrarHistorico("conversa"); }
    this.renderTudo();
    this.emitir("zt:conversa-aberta", { chatId: id, phone: c?.phone ?? null });
    if (!this.msgs.has(id) || !this.cursoresMsgs.has(id)) {
      try { await this.carregarMensagens(id); } catch (e) { this.erro(e); }
      if (this.aberta !== id) return;
    }
    this.renderMensagens("fim");
    if (opcoes.msg) void this.irPara(opcoes.msg);
    this.marcarLidaAberta();
    void this.api.atividade(id, "viewing").catch(() => undefined);
    if (this.relogioPresencaChat) clearInterval(this.relogioPresencaChat);
    if (this.api.subscreverPresenca && this.pode("presence-subscribe") && c?.kind === "direct") {
      const sub = () => { if (this.aberta === id) void this.api?.subscreverPresenca?.(id).catch((e) => this.indisponivel("presence-subscribe", e)); };
      sub(); this.relogioPresencaChat = setInterval(sub, 9 * 60_000);
    }
    if (this.pode("internal-notes")) void this.api.notas(id).then((n) => { this.notas.set(id, n); this.juntarNotas(id); }).catch((e) => this.indisponivel("internal-notes", e));
    // Grupos: os participantes (nomes, administradores) vêm em GET /chats/{id}; servem o cabeçalho, as menções e o painel.
    if (c?.kind === "group" && !c.participants?.length) void this.api.conversa(id).then((n) => {
      const atual = this.conversas.get(id); if (!atual) return;
      atual.participants = n.participants; atual.participantsCount = n.participantsCount ?? n.participants?.length; if (!atual.name && n.name) atual.name = n.name;
      if (this.aberta === id) { this.renderCabecalho(); this.renderMensagens("manter"); if (this.painel === "contacto") this.renderPainel(); }
    }).catch(() => undefined);
    setTimeout(() => { if (this.largura !== "estreita") (this.$("[data-texto]") as HTMLTextAreaElement | null)?.focus(); }, 20);
  }

  private relogioPresencaChat: ReturnType<typeof setInterval> | null = null;

  private juntarNotas(id: string) {
    const n = this.notas.get(id) ?? [];
    let mudou = false;
    for (const x of n) {
      if (!x.author.name) x.author.name = this.agentePorId(x.author.id).name;
      if (!this.msgs.get(id)?.some((m) => m.id === x.id)) { this.guardarMsg({ id: x.id, chatId: id, fromMe: true, type: "note", internal: true, text: x.text, reactions: [], status: "enviada", timestamp: x.createdAt, agent: { id: x.author.id, name: x.author.name } }); mudou = true; }
    }
    if (mudou && this.aberta === id) this.renderMensagens("manter");
  }

  private fecharConversa() {
    if (this.aberta) { this.guardarRascunho(); void this.api?.atividade(this.aberta, "idle").catch(() => undefined); }
    this.aberta = null; this.painel = null; this.selecao = null; this.ecra = "lista";
    this.renderTudo();
    (this.$("[data-pesquisa]") as HTMLElement | null)?.focus();
  }

  private marcarLidaAberta() {
    const id = this.aberta; if (!id || !this.api || document.visibilityState !== "visible") return;
    const c = this.conversas.get(id); if (!c) return;
    if (c.unread > 0 || c.markedUnread) {
      const ids = (this.msgs.get(id) ?? []).filter((m) => !m.fromMe && !m.internal).slice(-Math.min(100, Math.max(1, c.unread))).map((m) => m.id);
      const eraMarcada = c.markedUnread;
      c.unread = 0; c.markedUnread = false; this.agendarLista();
      void this.api.marcarLidas(id, ids).catch(() => undefined);
      if (eraMarcada) void this.api.alterarConversa(id, { markedUnread: false }).catch(() => undefined);
    }
  }

  // ------------------------------------------------------------------ histórico (telemóvel)

  private empurrarHistorico(ecra: string) {
    if (this.getAttribute("historico") === "off") return;
    try { history.pushState({ ...(history.state ?? {}), ztCaixa: ecra }, ""); } catch { /* sandbox */ }
  }
  private aoVoltar(_e: PopStateEvent) {
    if (this.largura !== "estreita") return;
    const camada = this.$(".camada");
    if (camada && camada.children.length) { this.fecharCamada(); return; }
    if (this.selecao) { this.selecao = null; this.renderColunaConversa(); return; }
    if (this.ecra === "painel") { this.painel = null; this.ecra = this.aberta ? "conversa" : "lista"; this.renderTudo(); return; }
    if (this.ecra === "conversa") { this.fecharConversa(); }
  }

  // ------------------------------------------------------------------ coluna da conversa

  private renderColunaConversa() {
    const col = this.$(".col-conversa"); if (!col) return;
    const t = this.t;
    if (this.sessaoTerminou) {
      col.innerHTML = `<div class="boas-vindas" role="alert">${icone("cadeado", "g")}<h2>${esc(t.t("sessaoTerminou"))}</h2>${this.atr("sessao-url", "session-endpoint") || this._obterSessao ? `<button class="btp" data-a="entrar-outra-vez">${esc(t.t("entrarOutraVez"))}</button>` : ""}</div>`;
      return;
    }
    if (!this.aberta) {
      const logo = this.getAttribute("logo");
      col.innerHTML = `<div class="boas-vindas"><slot name="empty">${logo ? `<img class="logo-bv" src="${ea(logo)}" alt="">` : `<span class="marca-bv">${MARCA_ZT.replace('class="marca-zt"', 'class="marca-zt" style="width:84px;height:84px;border-radius:18px"')}</span>`}
        <h2>${esc(this.atr("titulo") || t.t("boasVindasTitulo"))}</h2><p>${esc(t.t("boasVindas"))}</p></slot>
        ${this.api?.demo ? `<span class="demo">${esc(t.t("demo"))}</span>` : ""}
        <a class="rodape-zt" href="${LIGACAO_ZT}" target="_blank" rel="noopener">${MARCA_ZT}${esc(t.t("poweredBy"))}</a></div>`;
      return;
    }
    col.innerHTML = `<header class="cab cab-conv" data-cab></header><div data-fixadas></div>
      <div style="position:relative;flex:1;min-height:0;display:flex;flex-direction:column">
        <div class="fundo-wrap"><div class="fundo"></div></div>
        <div class="area" data-area role="log" aria-live="off" aria-label="${ea(t.t("mensagensPesquisa"))}" tabindex="-1"><div class="msgs" data-msgs></div></div>
        <button class="ir-fim" data-a="ir-fim" hidden aria-label="${ea(t.t("irParaFim"))}">${icone("setaBaixo")}</button>
        <div class="largar" data-largar hidden>${esc(t.t("largarAqui"))}</div>
      </div>
      <footer class="comp" data-comp></footer>`;
    const area = this.$("[data-area]")!;
    area.addEventListener("scroll", () => this.aoRolar(), { passive: true });
    this.renderCabecalho();
    this.renderMensagens("fim");
    this.renderCompositor();
  }

  private renderCabecalho() {
    const el = this.$("[data-cab]"); const id = this.aberta; if (!el || !id) return;
    const c = this.conversas.get(id) ?? ({ id, name: null, kind: "direct", unread: 0 } as Conversa);
    const t = this.t;
    if (this.selecao) {
      const n = this.selecao.size;
      el.innerHTML = `<button class="bti" data-a="sair-sel" aria-label="${ea(t.t("cancelar"))}">${icone("fechar")}</button><h2 style="font-size:1.05em;font-weight:500" aria-live="polite">${esc(t.t("nSelecionadas", { n }))}</h2>
        ${this.pode("enviar") ? `<button class="bti" data-a="sel-reencaminhar" aria-label="${ea(t.t("reencaminhar"))}" ${n ? "" : "disabled"}>${icone("reencaminhar")}</button>` : ""}
        <button class="bti" data-a="sel-favoritar" aria-label="${ea(t.t("favoritar"))}" ${n ? "" : "disabled"}>${icone("estrela")}</button>
        <button class="bti" data-a="sel-copiar" aria-label="${ea(t.t("copiar"))}" ${n ? "" : "disabled"}>${icone("copiar")}</button>
        <button class="bti" data-a="sel-apagar" aria-label="${ea(t.t("apagar"))}" ${n ? "" : "disabled"}>${icone("lixo")}</button>`;
      return;
    }
    const nome = nomeConversa(c);
    const pres = this.presencas.get(id);
    let st = ""; let verde = false;
    if (pres && pres.ate > Date.now()) {
      if (pres.state === "typing") { st = t.t("aEscrever"); verde = true; }
      else if (pres.state === "recording") { st = t.t("aGravar"); verde = true; }
      else if (pres.state === "online") st = t.t("online");
      else if (pres.lastSeen) { const d = new Date(pres.lastSeen); const dias = diasEntre(d, new Date()); st = dias === 0 ? t.t("vistoHoje", { hora: t.hora(d) }) : dias === 1 ? t.t("vistoOntem", { hora: t.hora(d) }) : t.t("vistoEm", { data: t.data(d) }); }
    }
    if (!st && c.kind === "group") st = (c.participants ?? []).map((p) => p.name ?? formatarNumero(p.id)).join(", ") || (c.participantsCount ? t.t("participantes", { n: c.participantsCount }) : "");
    if (!st && c.phone && c.name) st = formatarNumero(c.phone);
    const at = this.atividades.get(id);
    const colisao = at && at.ate > Date.now() ? `<span class="colisao" role="status">${esc(at.atividade === "typing" ? t.t("aEscreverAgente", { nome: at.nome }) : t.t("aVer", { nome: at.nome }))}</span>` : "";
    const est = c.status ?? "open";
    const corEst: Record<string, string> = { open: "#3DD68C", pending: "#F5B83D", resolved: "#8A94A6", snoozed: "#7A8CFF" };
    const nomeEst: Record<string, Chave> = { open: "aberta", pending: "pendenteEstado", resolved: "resolvida", snoozed: "adiada" };
    el.innerHTML = `<button class="bti so-estreita" data-a="fechar-conversa" aria-label="${ea(t.t("voltar"))}">${icone("voltar")}</button>
      <button class="quem" data-a="dados-contacto" aria-label="${ea(c.kind === "group" ? t.t("dadosGrupo") : t.t("dadosContacto"))}: ${ea(nome)}">${avatar(nome, { url: c.pictureUrl, grupo: c.kind === "group", tam: "am", id: c.id })}
        <span class="tx"><span class="nm">${esc(nome)}</span>${st ? `<span class="st ${verde ? "verde" : ""}">${esc(st)}</span>` : ""}</span></button>
      ${colisao}
      ${this.pode("assignment") ? `<button class="bt-atr ${c.assignee ? "" : "vazio"}" data-a="atribuir" aria-haspopup="menu" aria-label="${ea(t.t("atribuidaA"))}: ${ea(c.assignee?.name ?? t.t("ninguem"))}">${c.assignee ? avatar(c.assignee.name, { tam: "ap", id: c.assignee.id }) : icone("atribuir", "p")}<span class="t">${esc(c.assignee?.name.split(" ")[0] ?? t.t("atribuir"))}</span></button>
        <button class="bt-est" data-a="estado" aria-haspopup="menu" aria-label="${ea(t.t("estado"))}: ${ea(t.t(nomeEst[est]))}"><span class="pt" style="background:${corEst[est]}"></span><span class="t">${esc(t.t(nomeEst[est]))}</span>${icone("seta", "p")}</button>` : ""}
      <slot name="header-actions"></slot>
      <button class="bti" data-a="pesquisar-conversa" aria-label="${ea(t.t("pesquisarNaConversa"))}" title="${ea(t.t("pesquisarNaConversa"))} (Ctrl+Alt+Shift+F)">${icone("pesquisa")}</button>
      <button class="bti" data-a="menu-cab" aria-haspopup="menu" aria-label="${ea(t.t("menu"))}">${icone("menu")}</button>`;
  }

  private renderFixadas() {
    const el = this.$("[data-fixadas]"); if (!el || !this.aberta) return;
    const fix = (this.msgs.get(this.aberta) ?? []).filter((m) => m.pinned && !m.deleted);
    if (!fix.length || !this.pode("pin")) { el.innerHTML = ""; return; }
    const i = this.fixadaIdx % fix.length;
    const m = fix[fix.length - 1 - i];
    el.innerHTML = `<button class="fixadas" data-a="ir-fixada" data-id="${ea(m.id)}">${icone("pin")}<span class="tx">${fix.length > 1 ? `<small>${esc(this.t.t("nFixadas", { n: fix.length }))}</small>` : ""}${esc(textoSimples(m.text ?? "", 100) || this.t.t(m.type === "image" ? "foto" : m.type === "document" ? "documento" : "mensagem"))}</span></button>`;
  }

  private estaNoFundo(): boolean { const a = this.$("[data-area]"); return !a || a.scrollHeight - a.scrollTop - a.clientHeight < 80; }

  private renderMensagensSeAberta(ids?: string[]) {
    if (!this.aberta) return;
    if (ids && !ids.some((id) => this.msgs.get(this.aberta!)?.some((m) => m.id === id))) return;
    this.renderMensagens("manter");
  }

  private renderMensagens(modo: "fim" | "manter" | "manter-fundo" = "manter") {
    const caixa = this.$("[data-msgs]") as HTMLElement | null; const area = this.$("[data-area]") as HTMLElement | null;
    const id = this.aberta; if (!caixa || !area || !id) return;
    const t = this.t;
    const c = this.conversas.get(id);
    const l = this.msgs.get(id) ?? [];
    const grupo = c?.kind === "group";
    const foco = this.sr.activeElement as HTMLElement | null;
    const focoSel = foco?.closest?.("[data-msgs]") ? { id: foco.dataset.id, a: foco.dataset.a } : null;
    const topo = area.scrollTop, fundo = area.scrollHeight - area.scrollTop;
    const mencoes: Record<string, string> = {};
    for (const p of c?.participants ?? []) if (p.name) { mencoes[p.id] = p.name; const lid = p.lid; if (lid) mencoes[lid.split("@")[0]] = p.name; }
    // Menções que vêm na própria mensagem (o texto traz «@<número ou LID>»; a API diz o nome).
    for (const m of l) for (const x of m.mentions ?? []) if (x.name) { mencoes[x.tag ?? x.id] = x.name; mencoes[x.id] = x.name; }
    let h = "";
    if (this.cursoresMsgs.get(id)) h += `<button class="carregar-antigas" data-a="antigas">${esc(t.t("carregarAntigas"))}</button>`;
    let diaAnt = ""; let autorAnt = ""; let fromMeAnt: boolean | null = null; let tipoAnt = "";
    const porLer = this.porLerAoAbrir?.chat === id ? this.porLerAoAbrir.n : 0;
    const inbound = l.filter((m) => !m.fromMe && !m.internal);
    const primeiraPorLer = porLer ? inbound[Math.max(0, inbound.length - porLer)]?.id : null;
    for (const m of l) {
      const d = new Date(m.timestamp);
      const dia = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      if (dia !== diaAnt) { h += `<div class="dia" role="separator"><span>${esc(t.separadorDia(d))}</span></div>`; diaAnt = dia; autorAnt = ""; fromMeAnt = null; }
      if (m.id === primeiraPorLer) h += `<div class="faixa-porler" role="separator">${esc(t.t("nPorLer", { n: porLer }))}</div>`;
      const autor = m.fromMe ? "eu" : (m.author?.id ?? "ele");
      const tipoGrupo = m.internal ? "nota" : "msg";
      const cauda = autor !== autorAnt || fromMeAnt !== m.fromMe || tipoGrupo !== tipoAnt || m.type === "system";
      h += htmlMensagem(m, {
        t, grupo, cauda, selecionando: !!this.selecao, selecionada: !!this.selecao?.has(m.id),
        tocar: this.aTocar && this.aTocar.id === m.id ? this.aTocar : null, pode: (f) => this.pode(f), mencoes, ouvida: this.ouvidas.has(m.id) || m.status === "ouvida",
        autorCor: grupo ? corDe(m.author?.id ?? "") : undefined,
      });
      autorAnt = m.type === "system" ? "" : autor; fromMeAnt = m.fromMe; tipoAnt = tipoGrupo;
    }
    caixa.innerHTML = h;
    if (modo === "fim") area.scrollTop = area.scrollHeight;
    else if (modo === "manter-fundo") area.scrollTop = area.scrollHeight - fundo;
    else area.scrollTop = topo;
    if (focoSel?.id) (caixa.querySelector(`[data-id="${CSS_escape(focoSel.id)}"]${focoSel.a ? `[data-a="${focoSel.a}"]` : ""}`) as HTMLElement | null)?.focus({ preventScroll: true });
    this.renderFixadas();
    void this.carregarMedias(caixa, l);
    if (modo === "fim") { this.novasAbaixo = 0; this.renderIrFim(); }
  }

  private sondagensPedidas = new Set<string>();
  private async carregarMedias(caixa: HTMLElement, l: Mensagem[]) {
    if (!this.api) return;
    // Sondagens: os votos vêm de GET /messages/{id}/poll.
    if (this.api.sondagem) for (const m of l) if (m.type === "poll" && (!m.poll || m.poll.parcial) && !this.sondagensPedidas.has(m.id)) {
      this.sondagensPedidas.add(m.id);
      void this.api.sondagem(m.id).then((p) => { m.poll = p; if (this.aberta === m.chatId) this.renderMensagens("manter"); }).catch(() => undefined);
    }
    for (const el of Array.from(caixa.querySelectorAll("span.ph[data-media]"))) {
      const id = (el as HTMLElement).dataset.media!;
      const m = l.find((x) => x.id === id); if (!m) continue;
      const u = await this.api.urlMedia(m);
      if (u && el.isConnected) { const img = document.createElement("img"); img.src = u; img.alt = el.getAttribute("aria-label") ?? ""; img.dataset.media = id; el.replaceWith(img); }
    }
  }

  private aoRolar() {
    const a = this.$("[data-area]"); if (!a) return;
    if (this.estaNoFundo()) { if (this.novasAbaixo) { this.novasAbaixo = 0; this.marcarLidaAberta(); } }
    this.renderIrFim();
    if (a.scrollTop < 60 && this.aberta && this.cursoresMsgs.get(this.aberta) && !this._aCarregarAntigas) void this.carregarAntigas();
  }
  private _aCarregarAntigas = false;
  private async carregarAntigas() {
    if (!this.aberta) return;
    this._aCarregarAntigas = true;
    try { await this.carregarMensagens(this.aberta, true); this.renderMensagens("manter-fundo"); } catch (e) { this.erro(e); }
    this._aCarregarAntigas = false;
  }
  private renderIrFim() {
    const b = this.$("[data-a=ir-fim]") as HTMLElement | null; if (!b) return;
    b.hidden = this.estaNoFundo();
    b.innerHTML = `${icone("setaBaixo")}${this.novasAbaixo ? `<span class="cont">${this.novasAbaixo}</span>` : ""}`;
  }

  private async irPara(id: string) {
    for (let i = 0; i < 6; i++) {
      const el = this.sr.getElementById?.(`m-${id}`) ?? this.$(`#m-${CSS_escape(id)}`);
      if (el) {
        el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        el.classList.remove("realce"); void (el as HTMLElement).offsetWidth; el.classList.add("realce");
        setTimeout(() => el.classList.remove("realce"), 2200);
        return;
      }
      if (!this.aberta || !this.cursoresMsgs.get(this.aberta)) return;
      await this.carregarMensagens(this.aberta, true); this.renderMensagens("manter-fundo");
    }
  }

  // ------------------------------------------------------------------ compositor

  private bloqueioCompositor(c: Conversa | undefined): string | null {
    const t = this.t;
    if (!this.pode("enviar")) return t.t("semPermissao");
    if (c?.optedOut && !this.modoNota) return t.t("optedOut");
    if (c?.blocked && !this.modoNota) return t.t("bloqueado");
    if (c?.kind === "channel" && !this.modoNota) return t.t("abraNoTelemovel");
    if (this.bloqueioAte && this.bloqueioAte.getTime() > Date.now() && !this.modoNota) return t.t("depressa", { hora: t.hora(this.bloqueioAte) });
    return null;
  }

  private renderCompositor() {
    const el = this.$("[data-comp]"); const id = this.aberta; if (!el || !id) return;
    const t = this.t;
    const c = this.conversas.get(id);
    el.classList.toggle("nota", this.modoNota);
    if (this.gravacao) { this.renderGravacao(); return; }
    const bloq = this.bloqueioCompositor(c);
    const notas = this.pode("internal-notes") && this.pode("enviar");
    let h = "";
    if (notas) h += `<div class="modos" role="group"><button data-a="modo-resposta" aria-pressed="${!this.modoNota}">${esc(t.t("responder"))}</button><button class="nota" data-a="modo-nota" aria-pressed="${this.modoNota}">${icone("cadeado", "p")} ${esc(t.t("notaInterna"))}</button></div>`;
    if (bloq) { el.innerHTML = h + `<div class="bloqueio" role="status">${icone(c?.optedOut ? "bloquear" : "cadeado")}<span>${esc(bloq)}</span></div>`; return; }
    if (this.resposta) {
      const r = this.resposta;
      h += `<div class="previa"><span class="tx"><b>${esc(r.fromMe ? t.t("voce") : (r.author?.name ?? (c ? nomeConversa(c) : "")))}</b><span>${esc(textoSimples(r.text ?? "", 120) || t.t(r.type === "image" ? "foto" : r.type === "voice" ? "notaVoz" : r.type === "document" ? "documento" : "mensagem"))}</span></span><button class="bti" data-a="cancelar-resposta" aria-label="${ea(t.t("cancelar"))}">${icone("fechar", "p")}</button></div>`;
    }
    if (this.editando) h += `<div class="previa"><span class="tx"><b>${esc(t.t("aEditar"))}</b><span>${esc(textoSimples(this.editando.text ?? "", 120))}</span></span><button class="bti" data-a="cancelar-edicao" aria-label="${ea(t.t("cancelar"))}">${icone("fechar", "p")}</button></div>`;
    const texto = this.editando ? this.editando.text ?? "" : this.lerRascunho(id);
    h += `<div data-sugest></div><div class="barra">
      <div class="caixa-tx">
        ${!this.modoNota && !this.editando ? `<button class="bti" data-a="anexar" aria-haspopup="menu" aria-label="${ea(t.t("anexar"))}">${icone("mais")}</button>` : ""}
        <button class="bti" data-a="emojis" aria-label="${ea(t.t("emojis"))}" title="${ea(t.t("emojis"))} (Ctrl+Alt+E)">${icone("sorriso")}</button>
        <textarea data-texto rows="1" aria-label="${ea(this.modoNota ? t.t("notaInternaPh") : t.t("escreva"))}" placeholder="${ea(this.modoNota ? t.t("notaInternaPh") : t.t("escreva"))}" enterkeyhint="${this.largura === "estreita" ? "enter" : "send"}">${esc(texto)}</textarea>
      </div>
      <button class="bt-enviar" data-a="enviar" data-botao-enviar aria-label="${ea(t.t("enviar"))}">${icone("enviar")}</button>
    </div>
    <input type="file" data-ficheiro="doc" hidden multiple><input type="file" data-ficheiro="media" accept="image/*,video/*" hidden multiple><input type="file" data-ficheiro="camara" accept="image/*" capture="environment" hidden>`;
    el.innerHTML = h;
    this.atualizarBotaoEnviar();
    this.autoAltura();
  }

  private atualizarBotaoEnviar() {
    const ta = this.$("[data-texto]") as HTMLTextAreaElement | null; const b = this.$("[data-botao-enviar]") as HTMLButtonElement | null;
    if (!b) return;
    const vazio = !ta?.value.trim();
    const mic = vazio && !this.modoNota && !this.editando && this.pode("voice") && typeof MediaRecorder !== "undefined";
    b.classList.toggle("mic", mic);
    b.dataset.a = mic ? "gravar" : "enviar";
    b.setAttribute("aria-label", mic ? this.t.t("gravarVoz") : this.t.t("enviar"));
    b.innerHTML = icone(mic ? "micro" : "enviar");
    b.disabled = vazio && !mic;
  }
  private autoAltura() {
    const ta = this.$("[data-texto]") as HTMLTextAreaElement | null; if (!ta) return;
    ta.style.height = "auto";
    const area = this.$("[data-area]");
    const max = Math.max(120, (area?.clientHeight ?? 400) / 2);
    ta.style.height = `${Math.min(max, ta.scrollHeight)}px`;
  }

  private chaveRascunho(id: string) { return `zt-caixa:rasc:${(this.api as ApiZt | null)?.instancia ?? "demo"}:${id}`; }
  private lerRascunho(id: string): string { try { return sessionStorage.getItem(this.chaveRascunho(id)) ?? ""; } catch { return ""; } }
  private guardarRascunho() {
    const ta = this.$("[data-texto]") as HTMLTextAreaElement | null; if (!ta || !this.aberta || this.editando || this.modoNota) return;
    try { if (ta.value.trim()) sessionStorage.setItem(this.chaveRascunho(this.aberta), ta.value); else sessionStorage.removeItem(this.chaveRascunho(this.aberta)); } catch { /* */ }
  }

  private aoEscrever() {
    this.atualizarBotaoEnviar(); this.autoAltura();
    const ta = this.$("[data-texto]") as HTMLTextAreaElement; const id = this.aberta;
    if (!ta || !id || !this.api) return;
    this.guardarRascunho();
    this.sugestoes(ta);
    if (this.modoNota || !this.pode("presence")) return;
    const agora = Date.now();
    if (this.defs.aEscrever && ta.value && agora - this.ultimoAEscrever > 10_000) {
      this.ultimoAEscrever = agora;
      void this.api.presenca(id, "typing").catch((e) => this.indisponivel("presence", e));
      void this.api.atividade(id, "typing").catch(() => undefined);
    }
    if (this.pausaAEscrever) clearTimeout(this.pausaAEscrever);
    this.pausaAEscrever = setTimeout(() => this.pararAEscrever(), 5000);
  }
  private pararAEscrever() {
    if (this.pausaAEscrever) clearTimeout(this.pausaAEscrever);
    if (this.ultimoAEscrever && this.aberta && this.api) { void this.api.presenca(this.aberta, "paused").catch(() => undefined); void this.api.atividade(this.aberta, "viewing").catch(() => undefined); }
    this.ultimoAEscrever = 0;
  }

  private sugestoes(ta: HTMLTextAreaElement) {
    const antes = ta.value.slice(0, ta.selectionStart ?? ta.value.length);
    const c = this.aberta ? this.conversas.get(this.aberta) : undefined;
    let novo: Sugest | null = null;
    const barra = antes.match(/^\/(\S*)$/);
    const arroba = antes.match(/(?:^|\s)@([\p{L}\d]*)$/u);
    if (barra && this.pode("quick-replies") && this.respostas.length && !this.modoNota) {
      const q = norm(barra[1]);
      novo = { tipo: "/", sel: 0, itens: this.respostas.filter((r) => norm(r.shortcut).startsWith(q) || norm(r.title ?? "").includes(q)).slice(0, 8).map((r) => ({ id: r.id, titulo: `/${r.shortcut}`, sub: r.title ?? textoSimples(r.body, 60), valor: r.body })) };
    } else if (arroba && (c?.kind === "group" || this.modoNota)) {
      const q = norm(arroba[1]);
      const fonte = this.modoNota ? this.agentes.map((a) => ({ id: a.id, name: a.name })) : (c?.participants ?? []).map((p) => ({ id: p.id, name: p.name ?? formatarNumero(p.id) }));
      novo = { tipo: "@", sel: 0, itens: fonte.filter((p) => norm(p.name ?? "").includes(q)).slice(0, 8).map((p) => ({ id: p.id, titulo: p.name ?? p.id, valor: p.id })) };
    }
    this.sugest = novo && novo.itens.length ? novo : null;
    this.renderSugestoes();
  }
  private renderSugestoes() {
    const el = this.$("[data-sugest]"); if (!el) return;
    const s = this.sugest;
    if (!s) { el.innerHTML = ""; this.$("[data-texto]")?.removeAttribute("aria-activedescendant"); return; }
    el.innerHTML = `<div class="sugest" role="listbox" aria-label="${ea(s.tipo === "/" ? this.t.t("respostasRapidas") : this.t.t("participantes", { n: s.itens.length }))}">${s.itens.map((x, i) => `<button class="op" role="option" id="zt-sug-${i}" aria-selected="${i === s.sel}" data-a="sugestao" data-i="${i}"><code>${esc(x.titulo)}</code>${x.sub ? `<span>${esc(x.sub)}</span>` : ""}</button>`).join("")}</div>`;
    this.$("[data-texto]")?.setAttribute("aria-activedescendant", `zt-sug-${s.sel}`);
  }
  private async escolherSugestao(i: number) {
    const s = this.sugest; const ta = this.$("[data-texto]") as HTMLTextAreaElement | null; if (!s || !ta) return;
    const x = s.itens[i]; if (!x) return;
    const pos = ta.selectionStart ?? ta.value.length;
    const antes = ta.value.slice(0, pos), depois = ta.value.slice(pos);
    if (s.tipo === "/") {
      let corpo = x.valor;
      const c = this.aberta ? this.conversas.get(this.aberta) : undefined;
      if (/\{\{/.test(corpo) && this.api) corpo = await this.api.previsualizarResposta(x.id, { nome: (c?.name ?? "").split(" ")[0] ?? "", name: (c?.name ?? "").split(" ")[0] ?? "" }).catch(() => corpo.replace(/\{\{\w+\}\}/g, ""));
      ta.value = corpo + depois;
      ta.selectionStart = ta.selectionEnd = corpo.length;
    } else {
      const nome = x.titulo;
      const novoAntes = antes.replace(/@([\p{L}\d]*)$/u, `@${this.modoNota ? nome : x.valor} `);
      ta.value = novoAntes + depois; ta.selectionStart = ta.selectionEnd = novoAntes.length;
      (ta as HTMLTextAreaElement & { _mencoes?: Set<string> })._mencoes = new Set([...((ta as HTMLTextAreaElement & { _mencoes?: Set<string> })._mencoes ?? []), x.valor]);
    }
    this.sugest = null; this.renderSugestoes(); this.aoEscrever(); ta.focus();
  }

  private async enviarTexto() {
    const ta = this.$("[data-texto]") as HTMLTextAreaElement | null; const id = this.aberta;
    if (!ta || !id || !this.api) return;
    const texto = ta.value.replace(/\s+$/, "").replace(/^\n+/, "");
    if (!texto.trim()) return;
    const c = this.conversas.get(id);
    if (this.bloqueioCompositor(c)) return;
    const mencoes = [...((ta as HTMLTextAreaElement & { _mencoes?: Set<string> })._mencoes ?? [])].filter((m) => texto.includes(`@${m}`));
    (ta as HTMLTextAreaElement & { _mencoes?: Set<string> })._mencoes = new Set();
    ta.value = ""; this.sugest = null; this.renderSugestoes();
    try { sessionStorage.removeItem(this.chaveRascunho(id)); } catch { /* */ }
    this.pararAEscrever();
    if (this.editando) {
      const m = this.editando; this.editando = null;
      const antes = m.text; m.text = texto; m.edited = true;
      this.renderCompositor(); this.renderMensagens("manter");
      try { await this.api.editar(m.id, texto); } catch (e) { m.text = antes; this.renderMensagens("manter"); this.erro(e, "edit"); }
      this.focarTexto(); return;
    }
    if (this.modoNota) {
      const chave = novaChave();
      const eu = this.api.agente();
      const m: Mensagem = { id: chave, clientId: chave, chatId: id, fromMe: true, type: "note", internal: true, text: texto, reactions: [], status: "pendente", timestamp: new Date().toISOString(), agent: eu ? { id: eu.id, name: eu.name } : null };
      this.guardarMsg(m); this.renderMensagens("fim"); this.atualizarBotaoEnviar(); this.autoAltura();
      try { const n = await this.api.criarNota(id, texto, chave); m.id = n.id || m.id; m.status = "enviada"; const l = this.notas.get(id) ?? []; l.push(n); this.notas.set(id, l); this.renderMensagens("manter"); }
      catch (e) { m.status = "falhou"; this.renderMensagens("manter"); this.erro(e, "internal-notes"); }
      this.focarTexto(); return;
    }
    const resposta = this.resposta; this.resposta = null;
    this.renderCompositor();
    // Atribuir a mim ao responder numa conversa sem dono.
    if (c && !c.assignee && this.pode("assignment") && this.atr("auto-atribuir") !== "off" && this.api.agente()) {
      const eu = this.api.agente()!; c.assignee = { id: eu.id, name: eu.name };
      void this.api.atribuir(id, eu.id, c.version).catch(() => undefined);
    }
    await this.enviarOtimista({ type: "text", text: texto, quoted: resposta, mentions: mencoes });
    this.focarTexto();
  }
  private focarTexto() { setTimeout(() => (this.$("[data-texto]") as HTMLTextAreaElement | null)?.focus(), 0); }

  private async enviarOtimista(o: { type: Mensagem["type"]; text?: string; quoted?: Mensagem | null; ficheiro?: Blob; nomeFicheiro?: string; mentions?: string[]; extra?: Partial<Mensagem>; segundos?: number; onda?: number[] }, repetir?: Mensagem) {
    const id = this.aberta; if (!id || !this.api) return;
    const eu = this.api.agente();
    const c = this.conversas.get(id);
    const chave = repetir?.clientId ?? novaChave();
    const m: Mensagem = repetir ?? {
      id: chave, clientId: chave, chatId: id, fromMe: true, type: o.type, text: o.text ?? null, reactions: [], status: "pendente", timestamp: new Date().toISOString(),
      agent: eu ? { id: eu.id, name: eu.name } : null,
      quoted: o.quoted ? { id: o.quoted.id, preview: o.quoted.text ?? "", author: o.quoted.fromMe ? undefined : (o.quoted.author?.name ?? (c ? nomeConversa(c) : "")), type: o.quoted.type, fromMe: o.quoted.fromMe } : null,
      media: o.ficheiro ? { mime: o.ficheiro.type, name: o.nomeFicheiro, bytes: o.ficheiro.size, url: URL.createObjectURL(o.ficheiro), seconds: o.segundos, waveform: o.onda } : null,
      _ficheiro: o.ficheiro ?? null, ...(o.extra ?? {}),
    };
    m.status = "pendente"; m.erro = null;
    this.guardarMsg(m);
    if (c) { c.lastMessage = { ...m }; c.lastMessageAt = m.timestamp; }
    this.renderMensagens("fim"); this.agendarLista();
    try {
      let mediaId: string | undefined;
      if (m._ficheiro) mediaId = (await this.api.carregarMedia(m._ficheiro, m.media?.name ?? "ficheiro")).id;
      const r = await this.api.enviar({
        to: id, type: m.type, text: m.type === "text" ? (m.text ?? "") : undefined, caption: m.type !== "text" ? (m.text ?? undefined) : undefined,
        mediaId, fileName: m.media?.name, replyTo: m.quoted?.id, mentions: o.mentions, location: m.location ?? undefined, contacts: m.contacts ?? undefined,
        poll: m.poll ? { name: m.poll.name, options: m.poll.options.map((x) => x.name), multiple: m.poll.multiple } : undefined,
      }, chave);
      const atual = this.acharMsg(chave) ?? m;
      if (r.id && atual.id === chave) {
        // O evento pode ter chegado antes da resposta: não duplicar a mensagem.
        const l = this.msgs.get(id) ?? [];
        const outra = l.find((x) => x.id === r.id && x !== atual);
        if (outra) { Object.assign(outra, { agent: outra.agent ?? atual.agent, clientId: chave }); l.splice(l.indexOf(atual), 1); }
        else atual.id = r.id;
      }
      if (["sent", "enviada"].includes(r.state) && atual.status === "pendente") atual.status = "enviada";
      this.renderMensagens("manter");
      this.emitir("zt:mensagem-enviada", { chatId: id, messageId: atual.id });
    } catch (e) {
      const atual = this.acharMsg(chave) ?? m;
      atual.status = "falhou";
      this.tratarErroEnvio(e, c);
      this.renderMensagens("manter");
    }
  }

  private tratarErroEnvio(e: unknown, c?: Conversa) {
    const err = e as ErroApi;
    if ((err.code === "OPTED_OUT" || err.code === "CONSENT_REQUIRED") && c) { c.optedOut = true; this.renderCompositor(); this.aviso(this.t.t("optedOut")); return; }
    if (err.code === "BLOCKED" && c) { c.blocked = true; this.renderCompositor(); return; }
    if (err.status === 429) {
      if (/FIRST_CONTACT|NEW_CONTACT|DAILY/i.test(err.code)) { this.aviso(this.t.t("limiteNovos")); return; }
      this.bloqueioAte = err.retryAfter ?? new Date(Date.now() + 60_000);
      this.renderCompositor();
      setTimeout(() => { this.bloqueioAte = null; this.renderCompositor(); }, Math.max(1000, this.bloqueioAte.getTime() - Date.now()));
      return;
    }
    if (/FIRST_CONTACT|NEW_CONTACT_LIMIT/i.test(err.code ?? "")) { this.aviso(this.t.t("limiteNovos")); return; }
    this.erro(e);
  }

  // ------------------------------------------------------------------ anexos, voz, emojis

  private ficheirosEscolhidos(files: File[]) {
    if (!files.length || !this.aberta) return;
    const t = this.t;
    let lista = files.slice(0, 30);
    let atual = 0;
    const urls = new Map<File, string>();
    const url = (f: File) => { if (!urls.has(f)) urls.set(f, URL.createObjectURL(f)); return urls.get(f)!; };
    const desenhar = (dlg: HTMLElement) => {
      const f = lista[atual];
      const prev = f.type.startsWith("image/") ? `<img src="${ea(url(f))}" alt="${ea(f.name)}" style="max-width:100%;max-height:44vh;border-radius:8px;display:block;margin:0 auto">`
        : f.type.startsWith("video/") ? `<video src="${ea(url(f))}" controls style="max-width:100%;max-height:44vh;display:block;margin:0 auto"></video>`
        : `<div class="doc" style="justify-content:center">${icone("documento", "g")}<span class="tx"><span class="nm">${esc(f.name)}</span><span class="sub">${esc(t.bytes(f.size))}</span></span></div>`;
      (dlg.querySelector("[data-prev]") as HTMLElement).innerHTML = prev;
      (dlg.querySelector("[data-miniaturas]") as HTMLElement).innerHTML = lista.map((x, i) => `<button class="chip" data-i="${i}" aria-pressed="${i === atual}" style="${i === atual ? "outline:2px solid var(--_p)" : ""}">${x.type.startsWith("image/") ? icone("imagem", "p") : x.type.startsWith("video/") ? icone("video", "p") : icone("documento", "p")}${esc(x.name.slice(0, 18))}</button>`).join("") + `<label class="chip" style="cursor:pointer">${icone("mais", "p")}${esc(t.t("adicionar"))}<input type="file" multiple hidden data-mais></label>`;
    };
    this.dialogo({
      titulo: t.t("enviarPara", { nome: nomeConversa(this.conversas.get(this.aberta)!) }), largo: true,
      corpo: `<div data-prev></div><div class="chips" data-miniaturas></div><input class="campo" data-legenda placeholder="${ea(t.t("legenda"))}" aria-label="${ea(t.t("legenda"))}" style="width:100%">`,
      botoes: [{ texto: t.t("cancelar") }, { texto: t.t("enviar"), primario: true, icone: "enviar", acao: (dlg) => {
        const leg = (dlg.querySelector("[data-legenda]") as HTMLInputElement).value.trim();
        lista.forEach((f, i) => {
          const tipo: Mensagem["type"] = f.type.startsWith("image/") ? "image" : f.type.startsWith("video/") ? "video" : f.type.startsWith("audio/") ? "audio" : "document";
          void this.enviarOtimista({ type: tipo, text: i === 0 && leg ? leg : undefined, ficheiro: f, nomeFicheiro: f.name, quoted: i === 0 ? this.resposta : null });
        });
        this.resposta = null; this.renderCompositor();
      } }],
      aoAbrir: (dlg) => {
        desenhar(dlg);
        dlg.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest("[data-i]") as HTMLElement | null; if (b) { atual = Number(b.dataset.i); desenhar(dlg); } });
        dlg.addEventListener("change", (e) => { const inp = e.target as HTMLInputElement; if (inp.matches("[data-mais]") && inp.files) { lista = [...lista, ...Array.from(inp.files)].slice(0, 30); desenhar(dlg); } });
        setTimeout(() => (dlg.querySelector("[data-legenda]") as HTMLInputElement)?.focus(), 30);
      },
      aoFechar: () => { for (const u of urls.values()) setTimeout(() => URL.revokeObjectURL(u), 60_000); },
    });
  }

  private menuAnexos(ancora: HTMLElement) {
    const t = this.t;
    const it: ItemMenu[] = [
      { texto: t.t("documento"), icone: "documento", acao: () => (this.$("[data-ficheiro=doc]") as HTMLInputElement)?.click() },
      { texto: t.t("fotosVideos"), icone: "imagem", acao: () => (this.$("[data-ficheiro=media]") as HTMLInputElement)?.click() },
      { texto: t.t("camara"), icone: "camara", acao: () => (this.$("[data-ficheiro=camara]") as HTMLInputElement)?.click() },
      { texto: t.t("contacto"), icone: "contacto", acao: () => this.dialogoContacto() },
    ];
    if (this.pode("polls")) it.push({ texto: t.t("sondagem"), icone: "sondagem", acao: () => this.dialogoSondagem() });
    if (this.pode("scheduling")) it.push({ texto: t.t("agendar"), icone: "agendar", acao: () => this.dialogoAgendar() });
    this.menu(ancora, it, "cima");
  }

  private dialogoContacto() {
    const t = this.t;
    this.dialogo({ titulo: t.t("enviarContacto"), corpo: `<label style="display:block;margin-bottom:10px">${esc(t.t("nome"))}<input class="campo" data-n style="width:100%;margin-top:4px"></label><label style="display:block">${esc(t.t("numero"))}<input class="campo" data-tel inputmode="tel" style="width:100%;margin-top:4px" placeholder="${ea(t.t("numeroPh"))}"></label>`,
      botoes: [{ texto: t.t("cancelar") }, { texto: t.t("enviar"), primario: true, acao: (d) => {
        const name = (d.querySelector("[data-n]") as HTMLInputElement).value.trim(), phone = (d.querySelector("[data-tel]") as HTMLInputElement).value.trim();
        if (!name || !phone) return false;
        void this.enviarOtimista({ type: "contact", extra: { contacts: [{ name, phone }] } });
      } }] });
  }
  private dialogoSondagem() {
    const t = this.t;
    const op = (i: number) => `<input class="campo" data-op style="width:100%;margin-top:6px" placeholder="${ea(t.t("opcao", { n: i }))}" aria-label="${ea(t.t("opcao", { n: i }))}">`;
    this.dialogo({ titulo: t.t("criarSondagem"), corpo: `<input class="campo" data-q style="width:100%" placeholder="${ea(t.t("perguntaSondagem"))}" aria-label="${ea(t.t("perguntaSondagem"))}"><div data-ops>${op(1)}${op(2)}</div>
      <label class="def" style="border:0"><span>${esc(t.t("variasRespostas"))}</span><input type="checkbox" class="interruptor" data-mul></label>`,
      aoAbrir: (d) => d.addEventListener("input", (e) => {
        const ops = Array.from(d.querySelectorAll("[data-op]")) as HTMLInputElement[];
        if ((e.target as HTMLElement).matches("[data-op]") && ops[ops.length - 1].value && ops.length < 12) d.querySelector("[data-ops]")!.insertAdjacentHTML("beforeend", op(ops.length + 1));
      }),
      botoes: [{ texto: t.t("cancelar") }, { texto: t.t("enviar"), primario: true, acao: (d) => {
        const name = (d.querySelector("[data-q]") as HTMLInputElement).value.trim();
        const options = (Array.from(d.querySelectorAll("[data-op]")) as HTMLInputElement[]).map((x) => x.value.trim()).filter(Boolean);
        if (!name || options.length < 2) return false;
        void this.enviarOtimista({ type: "poll", extra: { poll: { name, multiple: (d.querySelector("[data-mul]") as HTMLInputElement).checked, options: options.map((o) => ({ name: o, votes: 0 })) } } });
      } }] });
  }
  private dialogoAgendar() {
    const t = this.t; const id = this.aberta; if (!id) return;
    const ta = this.$("[data-texto]") as HTMLTextAreaElement | null;
    const d0 = new Date(Date.now() + 3600_000); d0.setMinutes(0, 0, 0);
    const local = new Date(d0.getTime() - d0.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    this.dialogo({ titulo: t.t("agendar"), corpo: `<textarea class="campo" data-tx style="width:100%" aria-label="${ea(t.t("escreva"))}">${esc(ta?.value ?? "")}</textarea><label style="display:block;margin-top:10px">${esc(t.t("dataHora"))}<input type="datetime-local" class="campo" data-quando value="${local}" style="width:100%;margin-top:4px"></label>`,
      botoes: [{ texto: t.t("cancelar") }, { texto: t.t("agendar"), primario: true, acao: (d) => {
        const tx = (d.querySelector("[data-tx]") as HTMLTextAreaElement).value.trim(); const q = (d.querySelector("[data-quando]") as HTMLInputElement).value;
        if (!tx || !q || !this.api) return false;
        const quando = new Date(q).toISOString(); const chave = novaChave();
        const eu = this.api.agente();
        const m: Mensagem = { id: chave, clientId: chave, chatId: id, fromMe: true, type: "text", text: tx, reactions: [], status: "agendada", timestamp: new Date().toISOString(), scheduledFor: quando, agent: eu ? { id: eu.id, name: eu.name } : null };
        this.guardarMsg(m); this.renderMensagens("fim");
        if (ta) { ta.value = ""; this.aoEscrever(); }
        this.api.agendar(id, tx, quando, chave).then((r) => { m.id = r.id || m.id; }).catch((e) => { m.status = "falhou"; this.renderMensagens("manter"); this.erro(e, "scheduling"); });
      } }] });
  }

  private async gravar() {
    if (!this.aberta || this.gravacao) return;
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { this.aviso(this.t.t("microfoneRecusado")); return; }
    const tipos = ["audio/ogg;codecs=opus", "audio/webm;codecs=opus", "audio/mp4", "audio/webm"];
    const mime = tipos.find((x) => (MediaRecorder as unknown as { isTypeSupported?: (s: string) => boolean }).isTypeSupported?.(x)) ?? "";
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const partes: Blob[] = [];
    rec.ondataavailable = (e) => { if (e.data.size) partes.push(e.data); };
    let analisador: AnalyserNode | undefined; let ctx: AudioContext | undefined;
    try { ctx = new AudioContext(); analisador = ctx.createAnalyser(); analisador.fftSize = 256; ctx.createMediaStreamSource(stream).connect(analisador); } catch { /* sem níveis */ }
    const relogio = setInterval(() => this.renderGravacao(true), 150);
    this.gravacao = { rec, stream, partes, inicio: Date.now(), acumulado: 0, pausado: false, relogio, analisador, ctx, niveis: [] };
    rec.start(250);
    if (this.pode("presence")) void this.api?.presenca(this.aberta, "recording").catch(() => undefined);
    this.renderCompositor();
  }
  private tempoGravado(): number { const g = this.gravacao; if (!g) return 0; return (g.acumulado + (g.pausado ? 0 : Date.now() - g.inicio)) / 1000; }
  private renderGravacao(soAtualizar = false) {
    const el = this.$("[data-comp]"); const g = this.gravacao; if (!el || !g) return;
    if (g.analisador && !g.pausado) { const a = new Uint8Array(g.analisador.frequencyBinCount); g.analisador.getByteTimeDomainData(a); let max = 0; for (const v of a) max = Math.max(max, Math.abs(v - 128)); g.niveis.push(Math.min(100, 8 + max * 1.6)); if (g.niveis.length > 80) g.niveis.shift(); }
    const t = this.t;
    if (soAtualizar && el.querySelector(".gravar")) {
      (el.querySelector("[data-tempo-grav]") as HTMLElement).textContent = t.duracao(this.tempoGravado());
      (el.querySelector("[data-niveis]") as HTMLElement).innerHTML = g.niveis.map((n) => `<i style="height:${n}%"></i>`).join("");
      return;
    }
    const pausa = typeof g.rec.pause === "function";
    el.innerHTML = `<div class="gravar" role="group" aria-label="${ea(t.t("gravarVoz"))}">
      <button class="bti" data-a="descartar-voz" aria-label="${ea(t.t("descartar"))}">${icone("lixo")}</button>
      <span class="rec" aria-hidden="true"></span><span class="tempo" data-tempo-grav aria-live="off">${t.duracao(this.tempoGravado())}</span>
      <span class="niveis" data-niveis aria-hidden="true"></span>
      ${pausa ? `<button class="bti" data-a="pausar-voz" aria-label="${ea(g.pausado ? t.t("continuar") : t.t("pausar"))}">${icone(g.pausado ? "micro" : "pausa")}</button>` : ""}
      <button class="bt-enviar" data-a="enviar-voz" aria-label="${ea(t.t("pararGravacao"))}">${icone("enviar")}</button></div>`;
    (el.querySelector("[data-a=enviar-voz]") as HTMLElement)?.focus();
  }
  private pausarGravacao() {
    const g = this.gravacao; if (!g) return;
    if (g.pausado) { g.rec.resume(); g.inicio = Date.now(); g.pausado = false; } else { g.rec.pause(); g.acumulado += Date.now() - g.inicio; g.pausado = true; }
    this.renderGravacao();
  }
  private pararGravacao(cancelar: boolean) {
    const g = this.gravacao; if (!g) return;
    g.cancelado = cancelar;
    const segundos = this.tempoGravado();
    clearInterval(g.relogio);
    g.rec.onstop = () => {
      g.stream.getTracks().forEach((x) => x.stop()); void g.ctx?.close().catch(() => undefined);
      if (!cancelar && g.partes.length && segundos >= 0.5) {
        const blob = new Blob(g.partes, { type: g.rec.mimeType || "audio/webm" });
        void this.enviarOtimista({ type: "voice", ficheiro: blob, nomeFicheiro: `nota-de-voz.${(g.rec.mimeType || "audio/webm").includes("ogg") ? "ogg" : g.rec.mimeType.includes("mp4") ? "m4a" : "webm"}`, segundos, onda: g.niveis.filter((_, i) => i % 2 === 0).slice(-48) });
      }
    };
    try { g.rec.state !== "inactive" ? g.rec.stop() : g.rec.onstop?.(new Event("stop")); } catch { /* */ }
    if (this.aberta && this.api && this.pode("presence")) void this.api.presenca(this.aberta, "paused").catch(() => undefined);
    this.gravacao = null;
    if (this.montado) this.renderCompositor();
  }

  private painelEmojis(ancora: HTMLElement, aoEscolher: (e: string) => void) {
    const t = this.t;
    const recentes = (() => { try { return JSON.parse(localStorage.getItem("zt-caixa:emojis") || "[]") as string[]; } catch { return []; } })();
    const nomes = CAT_NOMES[t.idioma] ?? CAT_NOMES[t.idioma.startsWith("pt") ? "pt-PT" : "en"];
    const el = document.createElement("div");
    el.className = "emojis"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", t.t("emojis"));
    let cat = recentes.length ? "recentes" : LISTA_CATEGORIAS[0].id;
    const desenhar = (q = "") => {
      const gr = el.querySelector(".gr") as HTMLElement;
      const b = (e: string) => `<button data-e="${ea(e)}" aria-label="${ea(e)}">${e}</button>`;
      if (q) { gr.innerHTML = pesquisarEmojis(q).map((x) => b(x.e)).join("") || `<h4>${esc(t.t("semResultados"))}</h4>`; return; }
      if (cat === "recentes") gr.innerHTML = recentes.map(b).join("");
      else { const c = LISTA_CATEGORIAS.find((x) => x.id === cat)!; gr.innerHTML = `<h4>${esc(nomes[LISTA_CATEGORIAS.indexOf(c)] ?? c.id)}</h4>` + c.emojis.map((x) => b(x.e)).join(""); }
      el.querySelectorAll(".cats button").forEach((x) => x.setAttribute("aria-selected", String((x as HTMLElement).dataset.cat === cat)));
    };
    el.innerHTML = `<div class="cats" role="tablist">${recentes.length ? `<button role="tab" data-cat="recentes" aria-label="Recentes">🕘</button>` : ""}${LISTA_CATEGORIAS.map((c, i) => `<button role="tab" data-cat="${c.id}" aria-label="${ea(nomes[i] ?? c.id)}">${c.icone}</button>`).join("")}</div>
      <div class="pq"><input type="search" placeholder="${ea(t.t("pesquisar"))}" aria-label="${ea(t.t("pesquisar"))}"></div><div class="gr"></div>`;
    el.addEventListener("click", (e) => {
      const x = (e.target as HTMLElement).closest("button") as HTMLElement | null; if (!x) return;
      if (x.dataset.cat) { cat = x.dataset.cat; (el.querySelector("input") as HTMLInputElement).value = ""; desenhar(); return; }
      if (x.dataset.e) {
        const lista = [x.dataset.e, ...recentes.filter((r) => r !== x.dataset.e)].slice(0, 32);
        try { localStorage.setItem("zt-caixa:emojis", JSON.stringify(lista)); } catch { /* */ }
        aoEscolher(x.dataset.e);
      }
    });
    el.addEventListener("input", (e) => desenhar((e.target as HTMLInputElement).value));
    this.mostrarNaCamada(el, ancora, "cima");
    desenhar();
    setTimeout(() => (el.querySelector("input") as HTMLInputElement)?.focus(), 20);
  }

  private inserirTexto(s: string) {
    const ta = this.$("[data-texto]") as HTMLTextAreaElement | null; if (!ta) return;
    const a = ta.selectionStart ?? ta.value.length, b = ta.selectionEnd ?? a;
    ta.value = ta.value.slice(0, a) + s + ta.value.slice(b);
    ta.selectionStart = ta.selectionEnd = a + s.length;
    ta.focus(); this.aoEscrever();
  }

  // ------------------------------------------------------------------ ações sobre mensagens

  private async reagir(m: Mensagem, emoji: string) {
    if (!this.api) return;
    const minha = m.reactions.find((r) => r.fromMe);
    const novo = minha?.emoji === emoji ? null : emoji;
    const antes = m.reactions;
    const eu = this.api.agente();
    m.reactions = [...m.reactions.filter((r) => !r.fromMe), ...(novo ? [{ emoji: novo, by: eu?.id ?? "eu", byName: eu?.name, fromMe: true }] : [])];
    this.renderMensagens("manter");
    try { await this.api.reagir(m.id, novo); } catch (e) { m.reactions = antes; this.renderMensagens("manter"); this.erro(e, "reactions"); }
  }

  private barraReacoes(ancora: HTMLElement, m: Mensagem) {
    const el = document.createElement("div");
    el.className = "reacoes-rap"; el.setAttribute("role", "menu"); el.setAttribute("aria-label", this.t.t("reagir"));
    const minha = m.reactions.find((r) => r.fromMe)?.emoji;
    el.innerHTML = REACOES_RAPIDAS.map((e) => `<button role="menuitem" data-e="${ea(e)}" class="${minha === e ? "minha" : ""}" aria-label="${ea(e)}">${e}</button>`).join("") + `<button role="menuitem" class="mais" data-e="+" aria-label="${ea(this.t.t("emojis"))}">${icone("mais")}</button>`;
    el.addEventListener("click", (ev) => {
      const b = (ev.target as HTMLElement).closest("button") as HTMLElement | null; if (!b) return;
      if (b.dataset.e === "+") { this.fecharCamada(false); this.painelEmojis(ancora, (e) => { this.fecharCamada(); void this.reagir(m, e); }); return; }
      this.fecharCamada(); void this.reagir(m, b.dataset.e!);
    });
    el.addEventListener("keydown", (ev) => this.navegarMenu(ev, el, "horizontal"));
    this.mostrarNaCamada(el, ancora, "cima");
    (el.querySelector("button") as HTMLElement)?.focus();
  }

  private menuMensagem(ancora: HTMLElement, m: Mensagem) {
    const t = this.t;
    const it: ItemMenu[] = [];
    if (m.internal) {
      if (m.text) it.push({ texto: t.t("copiar"), icone: "copiar", acao: () => this.copiar(m.text ?? "") });
      if (m.agent?.id === this.api?.agente()?.id || this.pode("atribuir-outros")) it.push({ texto: t.t("apagar"), icone: "lixo", perigo: true, acao: () => void this.apagarNota(m) });
      return this.menu(ancora, it);
    }
    const podeEnviar = this.pode("enviar") && !this.bloqueioCompositor(this.conversas.get(m.chatId));
    if (m.fromMe && m.status !== "pendente" && m.status !== "falhou") it.push({ texto: t.t("dadosMensagem"), icone: "info", acao: () => this.abrirPainel(`info:${m.id}`) });
    if (!m.deleted && podeEnviar) it.push({ texto: t.t("responder"), icone: "responder", acao: () => this.responder(m) });
    if (!m.deleted && this.pode("reactions")) it.push({ texto: t.t("reagir"), icone: "sorriso", acao: () => setTimeout(() => this.barraReacoes(ancora, m), 0) });
    if (!m.deleted && this.pode("enviar") && this.pode("forward")) it.push({ texto: t.t("reencaminhar"), icone: "reencaminhar", acao: () => this.dialogoReencaminhar([m]) });
    if (!m.deleted && this.pode("pin")) it.push(m.pinned ? { texto: t.t("desafixar"), icone: "pin", acao: () => void this.alternar(m, "pinned") }
      : { texto: t.t("fixar"), icone: "pin", sub: () => (["24h", "7d", "30d"] as const).map((d) => ({ texto: t.t(d === "24h" ? "fixar24h" : d === "7d" ? "fixar7d" : "fixar30d"), acao: () => void this.alternar(m, "pinned", d) })) });
    if (!m.deleted && this.pode("star")) it.push({ texto: m.starred ? t.t("desfavoritar") : t.t("favoritar"), icone: "estrela", acao: () => void this.alternar(m, "starred") });
    if (m.text && !m.deleted) it.push({ texto: t.t("copiar"), icone: "copiar", acao: () => this.copiar(m.text ?? "") });
    if (m.fromMe && m.type === "text" && !m.deleted && Date.now() - Date.parse(m.timestamp) < 15 * 60_000 && this.pode("edit") && podeEnviar && m.status !== "pendente" && m.status !== "falhou") it.push({ texto: t.t("editar"), icone: "editar", acao: () => this.editar(m) });
    if (m.media && !m.deleted && m.type !== "voice") it.push({ texto: t.t("descarregar"), icone: "descarregar", acao: () => void this.descarregar(m) });
    it.push({ texto: t.t("selecionar"), icone: "selecionar", acao: () => { this.selecao = new Set([m.id]); this.renderCabecalho(); this.renderMensagens("manter"); } });
    if (this.pode("delete")) it.push({ sep: true }, { texto: t.t("apagar"), icone: "lixo", perigo: true, acao: () => this.dialogoApagar([m]) });
    this.menu(ancora, it);
  }

  private responder(m: Mensagem) { this.resposta = m; this.editando = null; this.modoNota = false; this.renderCompositor(); this.focarTexto(); }
  private editar(m: Mensagem) { this.editando = m; this.resposta = null; this.modoNota = false; this.renderCompositor(); const ta = this.$("[data-texto]") as HTMLTextAreaElement | null; if (ta) { ta.focus(); ta.selectionStart = ta.selectionEnd = ta.value.length; } }

  private async alternar(m: Mensagem, campo: "pinned" | "starred", duracao?: "24h" | "7d" | "30d") {
    if (!this.api) return;
    const novo = !m[campo]; m[campo] = novo; this.renderMensagens("manter");
    try { if (campo === "pinned") await this.api.fixar(m.id, novo, duracao); else await this.api.favoritar(m.id, novo); }
    catch (e) {
      m[campo] = !novo; this.renderMensagens("manter");
      if ((e as ErroApi).status === 409 && campo === "pinned") return this.aviso(this.t.t("nFixadas", { n: 3 }));
      this.erro(e, campo === "pinned" ? "pin" : "star");
    }
  }
  private copiar(s: string) { void navigator.clipboard?.writeText(s).then(() => this.aviso(this.t.t("copiado"))).catch(() => undefined); }
  private async descarregar(m: Mensagem) {
    const u = await this.api?.urlMedia(m); if (!u) return this.aviso(this.t.t("erroGenerico"));
    const a = document.createElement("a"); a.href = u; a.download = m.media?.name ?? "ficheiro"; a.rel = "noopener"; a.target = "_blank";
    this.sr.appendChild(a); a.click(); a.remove();
  }
  private async apagarNota(m: Mensagem) {
    if (!this.api) return;
    const l = this.msgs.get(m.chatId); if (l) this.msgs.set(m.chatId, l.filter((x) => x.id !== m.id));
    this.notas.set(m.chatId, (this.notas.get(m.chatId) ?? []).filter((x) => x.id !== m.id));
    this.renderMensagens("manter"); if (this.painel === "contacto") this.renderPainel();
    try { await this.api.apagarNota(m.chatId, m.id); } catch (e) { this.erro(e); }
  }

  private dialogoApagar(ms: Mensagem[]) {
    const t = this.t;
    const janela = 60 * 3600_000;
    const paraTodos = ms.every((m) => m.fromMe && !m.deleted && Date.now() - Date.parse(m.timestamp) < janela && m.status !== "falhou" && m.status !== "pendente");
    const botoes: BotaoDlg[] = [];
    if (paraTodos) botoes.push({ texto: t.t("apagarParaTodos"), perigo: true, acao: () => void this.apagar(ms, "everyone") });
    botoes.push({ texto: t.t("apagarParaMim"), perigo: !paraTodos, acao: () => void this.apagar(ms, "me") }, { texto: t.t("cancelar") });
    this.dialogo({ titulo: t.t("apagarMensagens", { n: ms.length }), alerta: true, coluna: true, botoes });
  }
  private async apagar(ms: Mensagem[], para: "me" | "everyone") {
    if (!this.api) return;
    this.selecao = null;
    for (const m of ms) {
      const l = this.msgs.get(m.chatId)!;
      if (m.status === "falhou" && m.clientId === m.id) { l.splice(l.indexOf(m), 1); continue; }
      if (para === "me") l.splice(l.indexOf(m), 1); else { m.deleted = true; m.text = null; m.media = null; }
      this.api.apagar(m.id, para).catch((e) => this.erro(e, "delete"));
    }
    this.renderCabecalho(); this.renderMensagens("manter"); this.agendarLista();
  }

  private dialogoReencaminhar(ms: Mensagem[]) {
    const t = this.t;
    const escolhidas = new Set<string>();
    const desenhar = (d: HTMLElement, q = "") => {
      const l = [...this.conversas.values()].filter((c) => c.kind !== "channel" && !c.optedOut && (!q || norm(nomeConversa(c)).includes(norm(q)))).sort((a, b) => (Date.parse(b.lastMessageAt ?? "") || 0) - (Date.parse(a.lastMessageAt ?? "") || 0)).slice(0, 40);
      (d.querySelector("[data-lst]") as HTMLElement).innerHTML = `<div class="tit-bloco" style="padding-left:4px">${esc(t.t("recentes"))}</div>` + l.map((c) => `<label class="escolha"><input type="checkbox" value="${ea(c.id)}" ${escolhidas.has(c.id) ? "checked" : ""}>${avatar(nomeConversa(c), { tam: "am", grupo: c.kind === "group", id: c.id, url: c.pictureUrl })}<span>${esc(nomeConversa(c))}</span></label>`).join("");
      (d.querySelector("[data-esc]") as HTMLElement).innerHTML = [...escolhidas].map((id) => `<span class="chip">${esc(nomeConversa(this.conversas.get(id)!))}</span>`).join("");
    };
    this.dialogo({
      titulo: t.t("reencaminharPara"), corpo: `<div class="pesq" style="padding:0 0 6px"><label>${icone("pesquisa", "p")}<input type="search" data-q placeholder="${ea(t.t("pesquisar"))}" aria-label="${ea(t.t("pesquisar"))}"></label></div><div data-lst style="max-height:46vh;overflow-y:auto"></div><div class="chips" data-esc aria-live="polite"></div>`,
      botoes: [{ texto: t.t("cancelar") }, { texto: t.t("reencaminhar"), primario: true, icone: "enviar", acao: () => {
        if (!escolhidas.size || !this.api) return false;
        for (const m of ms) this.api.reencaminhar(m.id, [...escolhidas]).catch((e) => this.erro(e, "forward"));
        this.selecao = null; this.renderCabecalho(); this.renderMensagens("manter");
        this.aviso(`${t.t("reencaminhar")} ✓`);
      } }],
      aoAbrir: (d) => {
        desenhar(d);
        d.addEventListener("change", (e) => {
          const c = e.target as HTMLInputElement; if (c.type !== "checkbox") return;
          if (c.checked && escolhidas.size >= 5) { c.checked = false; this.aviso(t.t("maxReencaminhar")); return; }
          if (c.checked) escolhidas.add(c.value); else escolhidas.delete(c.value);
          (d.querySelector("[data-esc]") as HTMLElement).innerHTML = [...escolhidas].map((id) => `<span class="chip">${esc(nomeConversa(this.conversas.get(id)!))}</span>`).join("");
        });
        d.addEventListener("input", (e) => { if ((e.target as HTMLElement).matches("[data-q]")) desenhar(d, (e.target as HTMLInputElement).value); });
        setTimeout(() => (d.querySelector("[data-q]") as HTMLElement)?.focus(), 30);
      },
    });
  }

  private menuFalha(ancora: HTMLElement, m: Mensagem) {
    const t = this.t;
    this.menu(ancora, [{ tit: t.t("naoFoiPossivelEnviar") }, { texto: t.t("tentarOutraVez"), icone: "enviar", acao: () => void this.enviarOtimista({ type: m.type }, m) }, { texto: t.t("apagar"), icone: "lixo", perigo: true, acao: () => void this.apagar([m], "me") }]);
  }

  // ------------------------------------------------------------------ áudio

  private async tocar(id: string) {
    const m = this.acharMsg(id); if (!m || !this.api) return;
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.addEventListener("timeupdate", () => this.progressoAudio());
      this.audio.addEventListener("ended", () => { if (this.aTocar) { this.aTocar.aTocar = false; this.aTocar.prog = 0; } this.renderMensagens("manter"); this.renderMini(); });
    }
    if (this.aTocar?.id === id) {
      if (this.aTocar.aTocar) { this.audio.pause(); this.aTocar.aTocar = false; }
      else { await this.audio.play().catch(() => undefined); this.aTocar.aTocar = true; }
    } else {
      const u = await this.api.urlMedia(m); if (!u) return this.aviso(this.t.t("erroGenerico"));
      this.audio.src = u; this.audio.playbackRate = this.aTocar?.vel ?? 1;
      this.aTocar = { id, chatId: m.chatId, prog: 0, vel: this.aTocar?.vel ?? 1, aTocar: true };
      await this.audio.play().catch(() => undefined);
      if (!m.fromMe && m.type === "voice" && !this.ouvidas.has(id) && this.pode("played")) { this.ouvidas.add(id); void this.api.ouvida(id).catch((e) => this.indisponivel("played", e)); }
    }
    this.renderMensagens("manter"); this.renderMini();
  }
  private progressoAudio() {
    const a = this.audio, s = this.aTocar; if (!a || !s) return;
    const dur = isFinite(a.duration) && a.duration > 0 ? a.duration : (this.acharMsg(s.id)?.media?.seconds ?? 1);
    s.prog = Math.min(1, a.currentTime / dur);
    const el = this.$(`[data-voz="${CSS_escape(s.id)}"]`);
    if (el) {
      const barras = el.querySelectorAll(".onda i"); const n = Math.round(barras.length * s.prog);
      barras.forEach((b, i) => b.classList.toggle("ja", i < n));
      const tx = this.$(`[data-tempo="${CSS_escape(s.id)}"]`); if (tx) tx.textContent = this.t.duracao(a.currentTime);
      el.querySelector(".onda")?.setAttribute("aria-valuenow", String(Math.round(a.currentTime)));
    }
  }
  private velocidade(delta?: number) {
    if (!this.aTocar || !this.audio) return;
    const vs = [1, 1.5, 2]; let i = vs.indexOf(this.aTocar.vel);
    i = delta === undefined ? (i + 1) % vs.length : Math.max(0, Math.min(vs.length - 1, i + delta));
    this.aTocar.vel = vs[i]; this.audio.playbackRate = vs[i];
    this.renderMensagens("manter");
  }

  // ------------------------------------------------------------------ menus da conversa

  private itensConversa(c: Conversa, cabecalho = false): ItemMenu[] {
    const t = this.t;
    const it: ItemMenu[] = [];
    if (cabecalho) {
      it.push({ texto: c.kind === "group" ? t.t("dadosGrupo") : t.t("dadosContacto"), icone: "info", acao: () => this.abrirPainel("contacto") });
      it.push({ texto: t.t("selecionarMensagens"), icone: "selecionar", acao: () => { this.selecao = new Set(); this.renderCabecalho(); this.renderMensagens("manter"); } });
    } else it.push({ texto: c.archived ? t.t("desarquivar") : t.t("arquivar"), icone: "arquivo", acao: () => void this.mudarConversa(c, { archived: !c.archived }) });
    if (this.pode("mute")) {
      if (c.mutedUntil) it.push({ texto: t.t("desativarSilencio"), icone: "sino", acao: () => void this.mudarConversa(c, { mutedUntil: null }) });
      else it.push({ texto: t.t("silenciar"), icone: "mudo", sub: () => [
        { texto: t.t("oitoHoras"), acao: () => void this.mudarConversa(c, { mutedUntil: Date.now() + 8 * 3600_000 }) },
        { texto: t.t("umaSemana"), acao: () => void this.mudarConversa(c, { mutedUntil: Date.now() + 7 * 86400_000 }) },
        { texto: t.t("sempre"), acao: () => void this.mudarConversa(c, { mutedUntil: -1 }) }] });
    }
    if (!cabecalho) {
      it.push({ texto: c.pinned ? t.t("desafixarConversa") : t.t("fixarConversa"), icone: "pin", acao: () => void this.mudarConversa(c, { pinned: !c.pinned }) });
      it.push({ texto: c.unread || c.markedUnread ? t.t("marcarLida") : t.t("marcarNaoLida"), icone: "lida", acao: () => void this.alternarLida(c) });
      it.push({ texto: c.starred ? t.t("removerFavoritos") : t.t("adicionarFavoritos"), icone: "estrela", acao: () => void this.mudarConversa(c, { starred: !c.starred }) });
      if (this.pode("assignment")) it.push({ texto: t.t("atribuirA"), icone: "atribuir", sub: () => this.itensAtribuir(c) });
      if (this.pode("labels") && this.etiquetas.length) it.push({ texto: t.t("etiquetar"), icone: "etiqueta", sub: () => this.itensEtiquetas(c) });
    }
    if (cabecalho) it.push({ texto: t.t("fecharConversa"), icone: "fechar", acao: () => this.fecharConversa() });
    it.push({ sep: true });
    if (this.pode("clear")) it.push({ texto: t.t("limparConversa"), icone: "lixo", acao: () => this.confirmar(t.t("confirmarLimpar"), t.t("limparConversa"), async () => { this.msgs.set(c.id, []); this.renderMensagens("manter"); await this.api?.limparConversa(c.id).catch((e) => this.erro(e, "clear")); }) });
    if (this.pode("delete-chat")) it.push({ texto: t.t("apagarConversa"), icone: "lixo", perigo: true, acao: () => this.confirmar(t.t("confirmarApagarConversa"), t.t("apagarConversa"), async () => { this.conversas.delete(c.id); if (this.aberta === c.id) this.fecharConversa(); this.agendarLista(); await this.api?.apagarConversa(c.id).catch((e) => this.erro(e, "delete-chat")); }) });
    if (cabecalho && c.kind === "direct" && this.api?.denunciar && this.pode("report")) it.push({ texto: t.t("denunciar"), icone: "alerta", perigo: true, acao: () => this.dialogoDenunciar(c) });
    if (c.kind === "direct" && this.pode("block")) it.push({ texto: c.blocked ? t.t("desbloquear") : t.t("bloquear"), icone: "bloquear", perigo: !c.blocked, acao: () => c.blocked ? void this.bloquear(c, false) : this.confirmar(t.t("confirmarBloquear", { nome: nomeConversa(c) }), t.t("bloquear"), () => this.bloquear(c, true)) });
    return it;
  }
  private dialogoDenunciar(c: Conversa) {
    const t = this.t;
    this.dialogo({ titulo: t.t("confirmarDenunciar", { nome: nomeConversa(c) }), alerta: true, corpo: `<label class="def" style="border:0"><span>${esc(t.t("bloquearTambem"))}</span><input type="checkbox" class="interruptor" data-bl checked></label>`,
      botoes: [{ texto: t.t("cancelar") }, { texto: t.t("denunciar"), perigo: true, acao: (d) => {
        const bl = (d.querySelector("[data-bl]") as HTMLInputElement).checked;
        void this.api?.denunciar?.(c.id, bl).then(() => { if (bl) { c.blocked = true; if (c.id === this.aberta) this.renderCompositor(); } this.aviso(t.t("denunciado")); }).catch((e) => this.erro(e, "report"));
      } }] });
  }
  private itensAtribuir(c: Conversa): ItemMenu[] {
    const t = this.t; const eu = this.api?.agente();
    const it: ItemMenu[] = [];
    if (eu) it.push({ texto: t.t("atribuirAMim"), icone: "atribuir", marcado: c.assignee?.id === eu.id, acao: () => void this.atribuir(c, eu) });
    if (this.pode("atribuir-outros")) for (const a of this.agentes.filter((x) => x.id !== eu?.id)) it.push({ texto: a.name, marcado: c.assignee?.id === a.id, acao: () => void this.atribuir(c, a) });
    if (c.assignee && (this.pode("atribuir-outros") || c.assignee.id === eu?.id)) it.push({ sep: true }, { texto: t.t("ninguem"), icone: "fechar", acao: () => void this.atribuir(c, null) });
    return it;
  }
  private itensEtiquetas(c: Conversa): ItemMenu[] {
    return this.etiquetas.map((e) => ({ texto: e.name, marcado: !!c.labels?.includes(e.id), acao: () => void this.etiquetar(c, e) }));
  }
  private itensEstado(c: Conversa): ItemMenu[] {
    const t = this.t;
    const op = (s: EstadoConversa, k: Chave) => ({ texto: t.t(k), marcado: c.status === s, acao: () => void this.mudarEstado(c, s) });
    return [op("open", "aberta"), op("pending", "pendenteEstado"), op("resolved", "resolvida"), ...(this.pode("snooze") ? [{ texto: t.t("adiarAte"), icone: "relogio", acao: () => this.dialogoAdiar(c) }] : [])];
  }

  private async mudarConversa(c: Conversa, p: Partial<Conversa>) {
    if (!this.api) return;
    if (p.pinned && [...this.conversas.values()].filter((x) => x.pinned).length >= 3) { this.aviso(this.t.t("maxFixadas")); return; }
    const antes: Partial<Conversa> = {}; for (const k of Object.keys(p) as (keyof Conversa)[]) (antes as Record<string, unknown>)[k] = c[k];
    Object.assign(c, p); this.agendarLista(); if (c.id === this.aberta) this.renderCabecalho();
    if (p.starred !== undefined && !this.favServidor()) this.guardarFavorita(c.id, p.starred);
    if (p.archived && c.id === this.aberta && this.largura === "estreita") this.fecharConversa();
    try { await this.api.alterarConversa(c.id, p); }
    catch (e) {
      Object.assign(c, antes); this.agendarLista();
      if ((e as ErroApi).status === 409 && p.pinned) { this.aviso(this.t.t("maxFixadas")); return; }
      this.erro(e, p.mutedUntil !== undefined ? "mute" : "chat-manage");
    }
  }
  private async alternarLida(c: Conversa) {
    if (c.unread || c.markedUnread) { const era = c.unread; c.unread = 0; await this.mudarConversa(c, { markedUnread: false }); const ids = (this.msgs.get(c.id) ?? []).filter((m) => !m.fromMe).slice(-Math.max(1, era)).map((m) => m.id); if (ids.length) void this.api?.marcarLidas(c.id, ids).catch(() => undefined); }
    else await this.mudarConversa(c, { markedUnread: true });
  }
  private async bloquear(c: Conversa, sim: boolean) {
    c.blocked = sim; if (c.id === this.aberta) this.renderCompositor();
    try { await this.api?.bloquear(c.id, sim); } catch (e) { c.blocked = !sim; this.erro(e, "block"); if (c.id === this.aberta) this.renderCompositor(); }
  }
  private async atribuir(c: Conversa, a: Agente | null) {
    if (!this.api) return;
    const antes = c.assignee; c.assignee = a ? { id: a.id, name: a.name } : null;
    this.agendarLista(); if (c.id === this.aberta) this.renderCabecalho(); if (this.painel === "contacto") this.renderPainel();
    try { await this.api.atribuir(c.id, a?.id ?? null, c.version); }
    catch (e) { c.assignee = antes; await this.conflito(c, e, "assignment"); }
  }
  private async mudarEstado(c: Conversa, s: EstadoConversa, ate?: string) {
    if (!this.api) return;
    const antes = c.status; c.status = s; c.snoozedUntil = ate ?? null;
    this.agendarLista(); if (c.id === this.aberta) this.renderCabecalho(); if (this.painel === "contacto") this.renderPainel();
    try { await this.api.mudarEstado(c.id, s, ate, c.version); }
    catch (e) { c.status = antes; await this.conflito(c, e, "assignment"); }
  }
  /** 412: alguém mudou primeiro — recarregar e dizer quem. */
  private async conflito(c: Conversa, e: unknown, f: string) {
    if (((e as ErroApi).status === 412 || (e as ErroApi).status === 409) && this.api) {
      const n = await this.api.conversa(c.id).catch(() => null);
      if (n) this.conversas.set(c.id, this.fixarNomes(n));
      this.aviso(`${this.t.t("erroGenerico")} ${n?.assignee ? `(${this.t.t("atribuidaA")}: ${n.assignee.name})` : ""}`);
    } else this.erro(e, f);
    this.agendarLista(); if (c.id === this.aberta) this.renderCabecalho(); if (this.painel === "contacto") this.renderPainel();
  }
  private async etiquetar(c: Conversa, e: Etiqueta) {
    if (!this.api) return;
    const tem = !!c.labels?.includes(e.id);
    c.labels = tem ? (c.labels ?? []).filter((x) => x !== e.id) : [...(c.labels ?? []), e.id];
    this.agendarLista(); if (this.painel === "contacto") this.renderPainel();
    try { await this.api.etiquetar(c.id, e.id, !tem); } catch (err) { this.erro(err, "labels"); }
  }
  private dialogoAdiar(c: Conversa) {
    const t = this.t;
    const d0 = new Date(Date.now() + 86400_000); d0.setHours(9, 0, 0, 0);
    const local = new Date(d0.getTime() - d0.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    this.dialogo({ titulo: t.t("adiarAte"), corpo: `<input type="datetime-local" class="campo" data-q value="${local}" style="width:100%" aria-label="${ea(t.t("dataHora"))}">`,
      botoes: [{ texto: t.t("cancelar") }, { texto: t.t("guardar"), primario: true, acao: (d) => { const v = (d.querySelector("[data-q]") as HTMLInputElement).value; if (!v) return false; void this.mudarEstado(c, "snoozed", new Date(v).toISOString()); } }] });
  }

  // ------------------------------------------------------------------ painel direito

  private abrirPainel(p: string) {
    this.painel = p;
    if (this.largura === "estreita") { this.ecra = "painel"; this.empurrarHistorico("painel"); }
    this.renderTudo();
    setTimeout(() => (this.$(".col-painel [data-foco]") as HTMLElement | null ?? this.$(".col-painel button") as HTMLElement | null)?.focus(), 30);
  }
  private fecharPainel() {
    this.painel = null; if (this.largura === "estreita") this.ecra = this.aberta ? "conversa" : "lista";
    this.renderTudo();
  }

  private renderPainel() {
    const el = this.$(".col-painel"); if (!el || !this.painel) return;
    const t = this.t;
    const c = this.aberta ? this.conversas.get(this.aberta) : undefined;
    const cab = (titulo: string) => `<header class="cab" style="gap:14px"><button class="bti" data-a="fechar-painel" aria-label="${ea(t.t("fechar"))}">${icone("fechar")}</button><h2 style="font-size:1.1em;font-weight:500">${esc(titulo)}</h2></header>`;
    if (this.painel === "contacto" && c) {
      const nome = nomeConversa(c);
      const notas = this.notas.get(c.id) ?? [];
      const ms = (this.msgs.get(c.id) ?? []).filter((m) => ["image", "video"].includes(m.type) && !m.deleted).slice(-3).reverse();
      const docs = (this.msgs.get(c.id) ?? []).filter((m) => (m.type === "document" || /https?:\/\//.test(m.text ?? "")) && !m.deleted).length;
      const nomeEst: Record<string, Chave> = { open: "aberta", pending: "pendenteEstado", resolved: "resolvida", snoozed: "adiada" };
      el.innerHTML = cab(c.kind === "group" ? t.t("dadosGrupo") : t.t("dadosContacto")) + `<div class="painel-sc">
        <div class="bloco centro">${avatar(nome, { url: c.pictureUrl, grupo: c.kind === "group", tam: "ag", id: c.id })}<div class="grande">${esc(nome)}</div><div class="sub">${esc(c.kind === "group" ? t.t("participantes", { n: c.participantsCount ?? c.participants?.length ?? 0 }) : c.phone ? formatarNumero(c.phone) : "")}</div>${c.isBusiness ? `<div class="etq">${esc(t.t("empresa"))}</div>` : ""}</div>
        ${c.about ? `<div class="bloco"><h3>${esc(t.t("recado"))}</h3><div>${esc(c.about)}</div></div>` : ""}
        ${c.kind === "direct" && this.api?.notaNegocio && this.pode("business-note") ? `<div class="bloco"><h3><span>${esc(t.t("notaContacto"))}</span>${this.pode("enviar") ? `<button class="lnk" data-a="editar-nota-negocio" aria-label="${ea(t.t("editar"))}">${icone("editar", "p")}</button>` : ""}</h3><div data-nota-negocio class="sub">…</div></div>` : ""}
        <div class="bloco"><h3><span>${esc(t.t("mediaLigacoesDocs"))}</span><button class="lnk" data-a="galeria" data-foco>${ms.length + docs}&nbsp;›</button></h3>
          ${ms.length ? `<div class="miniaturas">${ms.map((m) => `<button data-a="ver-media" data-id="${ea(m.id)}" aria-label="${ea(t.t("foto"))}">${m.media?.url || m.media?.thumbnail ? `<img src="${ea(m.media?.url ?? m.media?.thumbnail ?? "")}" alt="">` : ""}</button>`).join("")}</div>` : ""}</div>
        <div class="bloco"><button class="lin" data-a="favoritas-conversa">${icone("estrela")}<span>${esc(t.t("mensagensFavoritas"))}</span><span class="d">›</span></button>
          ${this.pode("mute") ? `<label class="lin">${icone("mudo")}<span>${esc(t.t("silenciar"))}</span><input type="checkbox" class="interruptor" data-a="silenciar-painel" style="margin-left:auto" ${c.mutedUntil ? "checked" : ""}></label>` : ""}</div>
        ${this.pode("assignment") ? `<div class="bloco"><h3>${esc(t.t("atribuidaA"))}</h3><button class="lin" data-a="atribuir">${c.assignee ? avatar(c.assignee.name, { tam: "ap", id: c.assignee.id }) : icone("atribuir")}<span>${esc(c.assignee?.name ?? t.t("ninguem"))}</span><span class="d">›</span></button>
          <h3 style="margin-top:8px">${esc(t.t("estado"))}</h3><button class="lin" data-a="estado">${icone("relogio")}<span>${esc(t.t(nomeEst[c.status ?? "open"]))}${c.snoozedUntil ? ` · ${esc(t.dataHora(c.snoozedUntil))}` : ""}</span><span class="d">›</span></button></div>` : ""}
        ${this.pode("labels") && this.etiquetas.length ? `<div class="bloco"><h3><span>${esc(t.t("etiquetas"))}</span><button class="lnk" data-a="etiquetar-painel">${icone("editar", "p")}</button></h3><div class="etqs">${(c.labels ?? []).map((id) => this.etiquetas.find((e) => e.id === id)).filter(Boolean).map((e) => `<span class="etq"><span class="etq-pt" style="background:${ea(e!.color)}"></span>${esc(e!.name)}</span>`).join("") || `<span class="sub">—</span>`}</div></div>` : ""}
        ${this.pode("internal-notes") ? `<div class="bloco"><h3>${esc(t.t("notasInternas"))} ${icone("cadeado", "p")}</h3>${notas.length ? notas.map((n) => `<div class="nota-it">${esc(n.text)}<small>${esc(n.author.name)} · ${esc(t.dataHora(n.createdAt))}</small>${n.author.id === this.api?.agente()?.id ? `<button data-a="apagar-nota" data-id="${ea(n.id)}" aria-label="${ea(t.t("apagar"))}">${icone("fechar", "p")}</button>` : ""}</div>`).join("") : `<div class="sub" style="margin-bottom:8px">${esc(t.t("semNotas"))}</div>`}
          ${this.pode("enviar") ? `<textarea class="campo" data-nova-nota style="width:100%" placeholder="${ea(t.t("notaInternaPh"))}" aria-label="${ea(t.t("notaInterna"))}"></textarea><div style="text-align:right;margin-top:8px"><button class="btp" data-a="guardar-nota">${esc(t.t("guardar"))}</button></div>` : ""}</div>` : ""}
        ${c.kind === "group" && c.participants?.length ? `<div class="bloco"><h3>${esc(t.t("participantes", { n: c.participants.length }))}</h3>${c.participants.map((p) => `<div class="part">${avatar(p.name ?? p.id, { tam: "am", id: p.id })}<span>${esc(p.name ?? formatarNumero(p.id))}</span>${p.admin ? `<span class="adm">${esc(t.t("admin"))}</span>` : ""}</div>`).join("")}</div>` : ""}
        <div class="bloco"><slot name="crm" class="slot-crm"></slot></div>
        <div class="bloco">${c.kind === "direct" && this.pode("block") ? `<button class="lin perigo" data-a="bloquear-painel">${icone("bloquear")}<span>${esc(c.blocked ? t.t("desbloquear") : t.t("bloquear"))} ${esc(nome)}</span></button>` : ""}
          ${this.pode("delete-chat") ? `<button class="lin perigo" data-a="apagar-conversa-painel">${icone("lixo")}<span>${esc(t.t("apagarConversa"))}</span></button>` : ""}</div>
      </div>`;
      if (c.kind === "direct" && this.api?.notaNegocio && this.pode("business-note")) void this.api.notaNegocio(c.id).then((tx) => { const alvo = this.$("[data-nota-negocio]"); if (alvo) { alvo.textContent = tx || "—"; (alvo as HTMLElement & { _tx?: string })._tx = tx; } }).catch((e) => { this.indisponivel("business-note", e); const alvo = this.$("[data-nota-negocio]"); if (alvo) alvo.closest(".bloco")?.remove(); });
      return;
    }
    if (this.painel === "pesquisa") {
      el.innerHTML = cab(t.t("pesquisarNaConversa")) + `<div class="pesq"><label>${icone("pesquisa", "p")}<input type="search" data-pesq-conversa data-foco placeholder="${ea(t.t("pesquisar"))}" aria-label="${ea(t.t("pesquisarNaConversa"))}"></label></div><div class="painel-sc" data-res-conversa style="background:var(--_pn)"></div>`;
      return;
    }
    if (this.painel === "favoritas" || this.painel === "favoritas-todas") {
      el.innerHTML = cab(t.t("mensagensFavoritas")) + `<div class="painel-sc" data-fav style="background:var(--_pn)"><div class="progresso"></div></div>`;
      void this.api?.pesquisar({ q: "", starred: true, chatId: this.painel === "favoritas" ? this.aberta ?? undefined : undefined, limit: 50 }).then((p) => {
        const alvo = this.$("[data-fav]"); if (!alvo) return;
        alvo.innerHTML = p.items.map((m) => this.htmlResultado(m, "")).join("") || `<div class="vazio">${esc(t.t("semResultados"))}</div>`;
      }).catch((e) => this.erro(e));
      return;
    }
    if (this.painel === "galeria") {
      el.innerHTML = cab(t.t("mediaLigacoesDocs")) + `<div class="abas" role="tablist"><button role="tab" data-a="aba-galeria" data-aba="media" aria-selected="true">${esc(t.t("media"))}</button><button role="tab" data-a="aba-galeria" data-aba="links" aria-selected="false">${esc(t.t("ligacoes"))}</button><button role="tab" data-a="aba-galeria" data-aba="docs" aria-selected="false">${esc(t.t("documentos"))}</button></div><div class="painel-sc" data-galeria style="background:var(--_pn)"></div>`;
      void this.renderGaleria("media");
      return;
    }
    if (this.painel.startsWith("info:")) {
      const id = this.painel.slice(5);
      const m = this.acharMsg(id);
      el.innerHTML = cab(t.t("dadosMensagem")) + `<div class="painel-sc"><div class="bloco" data-recibos>${m ? htmlMensagem(m, { t, grupo: false, cauda: true, selecionando: true, selecionada: false, pode: () => false }).replace('data-a="alternar-sel"', "") : ""}<div class="progresso"></div></div></div>`;
      void this.api?.recibos(id).then((r) => {
        const alvo = this.$("[data-recibos] .progresso"); if (!alvo) return;
        const lida = r.history.find((h) => h.status === "read" || h.status === "played");
        const entregue = r.history.find((h) => h.status === "delivered");
        alvo.outerHTML = `<div class="recibo">${icone("check2")}<div><b>${esc(t.t("lidaEm"))}</b><div class="sub">${lida ? esc(t.dataHora(lida.observedAt)) : "—"}</div></div></div><div class="recibo" style="border:0">${icone("check2")}<div><b>${esc(t.t("entregueEm"))}</b><div class="sub">${entregue ? esc(t.dataHora(entregue.observedAt)) : "—"}</div></div></div>`;
      }).catch(() => { const a = this.$("[data-recibos] .progresso"); if (a) a.remove(); });
      return;
    }
    el.innerHTML = cab("");
  }

  private async renderGaleria(aba: string) {
    const alvo = this.$("[data-galeria]"); if (!alvo || !this.api || !this.aberta) return;
    this.sr.querySelectorAll("[data-a=aba-galeria]").forEach((b) => b.setAttribute("aria-selected", String((b as HTMLElement).dataset.aba === aba)));
    alvo.innerHTML = `<div class="progresso"></div>`;
    const id = this.aberta;
    try {
      if (aba === "media") {
        const [a, b] = await Promise.all([this.api.pesquisar({ q: "", chatId: id, type: "image", limit: 60 }), this.api.pesquisar({ q: "", chatId: id, type: "video", limit: 60 })]);
        const l = [...a.items, ...b.items].sort((x, y) => y.timestamp.localeCompare(x.timestamp));
        for (const m of l) this.guardarMsg(m);
        alvo.innerHTML = l.length ? `<div class="grelha-media">${l.map((m) => `<button data-a="ver-media" data-id="${ea(m.id)}" aria-label="${ea(this.t.t(m.type === "video" ? "video" : "foto"))}">${m.media?.url || m.media?.thumbnail ? `<img src="${ea(m.media?.url ?? m.media?.thumbnail ?? "")}" alt="">` : icone(m.type === "video" ? "video" : "imagem")}</button>`).join("")}</div>` : `<div class="vazio">${esc(this.t.t("semResultados"))}</div>`;
      } else {
        const p = aba === "docs" ? await this.api.pesquisar({ q: "", chatId: id, type: "document", limit: 60 }) : await this.api.pesquisar({ q: "http", chatId: id, limit: 60 });
        const l = aba === "links" ? p.items.filter((m) => /https?:\/\//.test(m.text ?? "")) : p.items;
        alvo.innerHTML = l.map((m) => aba === "docs" ? `<button class="res-msg" data-a="abrir-msg" data-id="${ea(m.id)}" data-chat="${ea(id)}"><span class="l1"><b>${icone("documento", "p")} ${esc(m.media?.name ?? this.t.t("documento"))}</b><span>${esc(this.t.quandoLista(m.timestamp))}</span></span><span class="tx">${esc(this.t.bytes(m.media?.bytes))}</span></button>` : this.htmlResultado(m, "http")).join("") || `<div class="vazio">${esc(this.t.t("semResultados"))}</div>`;
      }
    } catch (e) { alvo.innerHTML = ""; this.erro(e); }
  }

  private async pesquisarConversa(q: string) {
    const alvo = this.$("[data-res-conversa]"); if (!alvo || !this.api || !this.aberta) return;
    if (!q.trim()) { alvo.innerHTML = ""; return; }
    const p = await this.api.pesquisar({ q, chatId: this.aberta, limit: 50 }).catch(() => ({ items: [] as Mensagem[] }));
    alvo.innerHTML = p.items.filter((m) => !m.internal).map((m) => this.htmlResultado(m, q)).join("") || `<div class="vazio">${esc(this.t.t("semResultados"))}</div>`;
  }

  // ------------------------------------------------------------------ visor de media

  private visor(id: string) {
    const m0 = this.acharMsg(id); if (!m0 || !this.api) return;
    const t = this.t;
    const lista = (this.msgs.get(m0.chatId) ?? []).filter((m) => ["image", "video", "gif"].includes(m.type) && !m.deleted && !m.viewOnce);
    let i = Math.max(0, lista.findIndex((m) => m.id === id));
    const el = document.createElement("div");
    el.className = "visor"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", t.t("media"));
    const c = this.conversas.get(m0.chatId);
    const desenhar = async () => {
      const m = lista[i];
      const u = await this.api!.urlMedia(m) ?? m.media?.thumbnail ?? "";
      const autor = m.fromMe ? t.t("voce") : (m.author?.name ?? (c ? nomeConversa(c) : ""));
      el.innerHTML = `<header>${avatar(autor, { tam: "am", id: m.author?.id ?? m.chatId })}<span class="tx">${esc(autor)}<small>${esc(t.dataHora(m.timestamp))}</small></span>
        ${this.pode("enviar") ? `<button class="bti" data-v="responder" aria-label="${ea(t.t("responder"))}">${icone("responder")}</button>` : ""}
        ${this.pode("star") ? `<button class="bti" data-v="favoritar" aria-label="${ea(m.starred ? t.t("desfavoritar") : t.t("favoritar"))}" aria-pressed="${!!m.starred}">${icone("estrela")}</button>` : ""}
        ${this.pode("enviar") && this.pode("forward") ? `<button class="bti" data-v="reencaminhar" aria-label="${ea(t.t("reencaminhar"))}">${icone("reencaminhar")}</button>` : ""}
        <button class="bti" data-v="descarregar" aria-label="${ea(t.t("descarregar"))}">${icone("descarregar")}</button>
        <button class="bti" data-v="fechar" aria-label="${ea(t.t("fechar"))}">${icone("fechar")}</button></header>
        <div class="palco">${m.type === "video" ? `<video src="${ea(u)}" controls autoplay></video>` : `<img src="${ea(u)}" alt="${ea(m.text ?? t.t("fotoDe", { nome: autor }))}" data-v="ampliar">`}
          ${i > 0 ? `<button class="nav e" data-v="ant" aria-label="←">${icone("esquerda")}</button>` : ""}${i < lista.length - 1 ? `<button class="nav d" data-v="seg" aria-label="→">${icone("direita")}</button>` : ""}</div>
        ${m.text ? `<div class="leg">${esc(m.text)}</div>` : ""}
        <div class="tira">${lista.map((x, j) => `<button data-v="ir" data-j="${j}" aria-current="${j === i}" aria-label="${j + 1}/${lista.length}">${x.media?.url || x.media?.thumbnail ? `<img src="${ea(x.media?.url ?? x.media?.thumbnail ?? "")}" alt="">` : icone("imagem")}</button>`).join("")}</div>`;
      (el.querySelector("[data-v=fechar]") as HTMLElement)?.focus();
    };
    el.addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest("[data-v]") as HTMLElement | null; if (!b) return;
      const m = lista[i];
      switch (b.dataset.v) {
        case "fechar": this.fecharCamada(); break;
        case "ant": i = Math.max(0, i - 1); void desenhar(); break;
        case "seg": i = Math.min(lista.length - 1, i + 1); void desenhar(); break;
        case "ir": i = Number(b.dataset.j); void desenhar(); break;
        case "ampliar": b.classList.toggle("amp"); break;
        case "descarregar": void this.descarregar(m); break;
        case "favoritar": void this.alternar(m, "starred").then(() => desenhar()); break;
        case "responder": this.fecharCamada(); this.responder(m); break;
        case "reencaminhar": this.fecharCamada(); this.dialogoReencaminhar([m]); break;
      }
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" && i > 0) { i--; void desenhar(); }
      else if (e.key === "ArrowRight" && i < lista.length - 1) { i++; void desenhar(); }
      else if (e.key === "Tab") this.prenderFoco(e, el);
    });
    this.focoAntes = this.sr.activeElement as HTMLElement | null;
    this.camada().appendChild(el);
    void desenhar();
  }

  // ------------------------------------------------------------------ camada: menus, diálogos, avisos

  private camada(): HTMLElement { return this.$(".camada") as HTMLElement; }
  private fecharCamada(devolverFoco = true) {
    const c = this.camada(); if (!c) return;
    const tinhaAlgo = c.children.length > 0;
    c.innerHTML = "";
    this.sr.querySelectorAll("[aria-expanded=true]").forEach((x) => x.setAttribute("aria-expanded", "false"));
    if (devolverFoco && tinhaAlgo && this.focoAntes?.isConnected) this.focoAntes.focus();
  }

  private mostrarNaCamada(el: HTMLElement, ancora: HTMLElement | null, lado: "baixo" | "cima" = "baixo") {
    this.focoAntes = (ancora ?? this.sr.activeElement) as HTMLElement | null;
    const camada = this.camada();
    camada.innerHTML = "";
    if (this.largura === "estreita" && el.classList.contains("menu")) {
      el.classList.remove("menu"); el.classList.add("folha", "menu");
      const fundo = document.createElement("div"); fundo.className = "fundo-dlg"; fundo.style.background = "rgba(0,0,0,.35)"; fundo.style.display = "block";
      fundo.addEventListener("click", (e) => { if (e.target === fundo) this.fecharCamada(); });
      fundo.appendChild(el); camada.appendChild(fundo);
      ancora?.setAttribute("aria-expanded", "true");
      return;
    }
    camada.appendChild(el);
    ancora?.setAttribute("aria-expanded", "true");
    const r = this.raiz.getBoundingClientRect();
    const a = ancora?.getBoundingClientRect() ?? { left: r.width / 2, right: r.width / 2, top: r.height / 2, bottom: r.height / 2 } as DOMRect;
    const w = el.offsetWidth, h = el.offsetHeight;
    let x = a.right - r.left - w; if (x < 8) x = Math.min(a.left - r.left, r.width - w - 8);
    x = Math.max(8, Math.min(x, r.width - w - 8));
    let y = lado === "cima" ? a.top - r.top - h - 6 : a.bottom - r.top + 4;
    if (y + h > r.height - 8) y = a.top - r.top - h - 4;
    if (y < 8) y = Math.min(r.height - h - 8, a.bottom - r.top + 4);
    el.style.left = `${Math.max(8, x)}px`; el.style.top = `${Math.max(8, y)}px`;
  }

  private menu(ancora: HTMLElement, itens: ItemMenu[], lado: "baixo" | "cima" = "baixo") {
    const el = document.createElement("div");
    el.className = "menu"; el.setAttribute("role", "menu");
    const desenhar = (l: ItemMenu[], voltar?: () => void) => {
      el.innerHTML = (voltar ? `<button role="menuitem" data-i="voltar">${icone("voltar")}${esc(this.t.t("voltar"))}</button><hr>` : "") + l.map((x, i) => x.sep ? "<hr>" : x.tit ? `<div class="tit">${esc(x.tit)}</div>` :
        `<button role="${x.marcado !== undefined ? "menuitemcheckbox" : "menuitem"}" data-i="${i}" class="${x.perigo ? "perigo" : ""}" ${x.marcado !== undefined ? `aria-checked="${x.marcado}"` : ""} ${x.sub ? 'aria-haspopup="menu"' : ""}>${x.icone ? icone(x.icone) : ""}<span>${esc(x.texto ?? "")}</span>${x.marcado ? `<span class="marca">${icone("check", "p")}</span>` : ""}${x.sub ? `<span class="marca">${icone("direita", "p")}</span>` : ""}</button>`).join("");
      el.onclick = (e) => {
        const b = (e.target as HTMLElement).closest("[data-i]") as HTMLElement | null; if (!b) return;
        if (b.dataset.i === "voltar") { desenhar(itens); (el.querySelector("[role^=menuitem]") as HTMLElement)?.focus(); return; }
        const it = l[Number(b.dataset.i)];
        if (it.sub) { desenhar(it.sub(), () => desenhar(itens)); (el.querySelector("[role^=menuitem]") as HTMLElement)?.focus(); return; }
        this.fecharCamada(); it.acao?.();
      };
    };
    desenhar(itens);
    el.addEventListener("keydown", (e) => this.navegarMenu(e, el));
    this.mostrarNaCamada(el, ancora, lado);
    (el.querySelector("[role^=menuitem]") as HTMLElement)?.focus();
  }

  private navegarMenu(e: KeyboardEvent, el: HTMLElement, eixo: "vertical" | "horizontal" = "vertical") {
    const itens = Array.from(el.querySelectorAll("[role^=menuitem]")) as HTMLElement[];
    const i = itens.indexOf(this.sr.activeElement as HTMLElement);
    const seg = eixo === "vertical" ? "ArrowDown" : "ArrowRight", ant = eixo === "vertical" ? "ArrowUp" : "ArrowLeft";
    if (e.key === seg) { e.preventDefault(); itens[(i + 1) % itens.length]?.focus(); }
    else if (e.key === ant) { e.preventDefault(); itens[(i - 1 + itens.length) % itens.length]?.focus(); }
    else if (e.key === "Home") { e.preventDefault(); itens[0]?.focus(); }
    else if (e.key === "End") { e.preventDefault(); itens[itens.length - 1]?.focus(); }
    else if (e.key === "Tab") { e.preventDefault(); this.fecharCamada(); }
  }

  private dialogo(o: { titulo: string; corpo?: string; botoes: BotaoDlg[]; alerta?: boolean; largo?: boolean; coluna?: boolean; aoAbrir?: (d: HTMLElement) => void; aoFechar?: () => void }) {
    this.focoAntes = this.sr.activeElement as HTMLElement | null;
    const fundo = document.createElement("div"); fundo.className = "fundo-dlg";
    const idT = `zt-dlg-${Math.random().toString(36).slice(2, 8)}`;
    fundo.innerHTML = `<div class="dlg ${o.largo ? "largo" : ""}" role="${o.alerta ? "alertdialog" : "dialog"}" aria-modal="true" aria-labelledby="${idT}">
      <header><h2 id="${idT}">${esc(o.titulo)}</h2>${o.alerta ? "" : `<button class="bti" data-fechar aria-label="${ea(this.t.t("fechar"))}">${icone("fechar")}</button>`}</header>
      ${o.corpo ? `<div class="corpo">${o.corpo}</div>` : ""}
      <footer class="${o.coluna ? "col" : ""}">${o.botoes.map((b, i) => `<button class="${b.primario ? "btp" : b.perigo ? "btp perigo" : "bts"}" data-b="${i}">${b.icone ? icone(b.icone, "p") : ""}${esc(b.texto)}</button>`).join("")}</footer></div>`;
    const dlg = fundo.querySelector(".dlg") as HTMLElement;
    const fechar = () => { this.fecharCamada(); o.aoFechar?.(); };
    fundo.addEventListener("click", (e) => {
      if (e.target === fundo && !o.alerta) return fechar();
      if ((e.target as HTMLElement).closest("[data-fechar]")) return fechar();
      const b = (e.target as HTMLElement).closest("[data-b]") as HTMLElement | null; if (!b) return;
      const bt = o.botoes[Number(b.dataset.b)];
      const r = bt.acao?.(dlg);
      if (r !== false) fechar();
    });
    fundo.addEventListener("keydown", (e) => { if (e.key === "Tab") this.prenderFoco(e, dlg); if (e.key === "Enter" && (e.target as HTMLElement).matches("input:not([type=checkbox])") && o.botoes.some((b) => b.primario)) { e.preventDefault(); (dlg.querySelector(".btp") as HTMLElement)?.click(); } });
    const camada = this.camada(); camada.innerHTML = ""; camada.appendChild(fundo);
    o.aoAbrir?.(dlg);
    setTimeout(() => { if (!dlg.contains(this.sr.activeElement)) ((dlg.querySelector("input,textarea,select") ?? dlg.querySelector("footer button")) as HTMLElement | null)?.focus(); }, 0);
  }
  private prenderFoco(e: KeyboardEvent, el: HTMLElement) {
    const f = Array.from(el.querySelectorAll("button,input,textarea,select,a[href],[tabindex='0']")).filter((x) => !(x as HTMLElement).hasAttribute("disabled") && (x as HTMLElement).offsetParent !== null) as HTMLElement[];
    if (!f.length) return;
    const i = f.indexOf(this.sr.activeElement as HTMLElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }
  private confirmar(texto: string, acaoTexto: string, acao: () => void | Promise<void>) {
    this.dialogo({ titulo: texto, alerta: true, botoes: [{ texto: this.t.t("cancelar") }, { texto: acaoTexto, perigo: true, acao: () => { void acao(); } }] });
  }

  private aviso(texto: string) {
    const r = this.raiz; if (!r) return;
    r.querySelector(".aviso")?.remove();
    const el = document.createElement("div"); el.className = "aviso"; el.setAttribute("role", "status"); el.textContent = texto;
    r.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }
  private anunciar(s: string) { const a = this.$("[data-anunciador]"); if (a) { a.textContent = ""; setTimeout(() => { a.textContent = s; }, 50); } }
  private erro(e: unknown, funcao?: string) {
    const err = e as ErroApi;
    if (funcao && ([404, 405, 501].includes(err.status) || err.code === "CAPABILITY_UNAVAILABLE")) {
      this.indisponiveis.add(funcao); this.aviso(this.t.t("indisponivel"));
      if (this.aberta) { this.renderCabecalho(); this.renderMensagens("manter"); this.renderCompositor(); }
      return;
    }
    if (err?.status === 401) return;
    this.aviso(err?.message && err.status !== 0 ? err.message : this.t.t("erroGenerico"));
    this.emitir("zt:erro", { code: err?.code, message: err?.message });
  }

  // ------------------------------------------------------------------ notificações

  private notificar(m: Mensagem, c?: Conversa) {
    if (!c || c.mutedUntil) return;
    if (this.defs.soAtribuidas && c.assignee && c.assignee.id !== this.api?.agente()?.id) return;
    const aVer = this.aberta === m.chatId && document.visibilityState === "visible";
    if (aVer) return;
    if (this.defs.som) this.bip();
    if (this.defs.notif && typeof Notification !== "undefined" && Notification.permission === "granted" && document.visibilityState === "hidden") {
      try {
        const n = new Notification(nomeConversa(c), { body: this.defs.preverTexto ? textoSimples(m.text ?? "", 120) || this.t.t("mensagem") : this.t.t("mensagem"), tag: `zt-${c.id}` });
        n.onclick = () => { window.focus(); void this.abrir(c.id); n.close(); };
      } catch { /* */ }
    }
  }
  private bip() {
    try {
      const C = (window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext); const ctx = new C();
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.3); setTimeout(() => void ctx.close(), 500);
    } catch { /* */ }
  }

  // ------------------------------------------------------------------ definições e perfil

  private guardarDefs() { try { localStorage.setItem("zt-caixa:defs", JSON.stringify(this.defs)); } catch { /* */ } }
  private dialogoDefinicoes() {
    const t = this.t; const d = this.defs;
    const sw = (k: keyof Defs, txt: string) => `<label class="def"><span>${esc(txt)}</span><input type="checkbox" class="interruptor" data-def="${k}" ${d[k] ? "checked" : ""}></label>`;
    const temaAtual = this.atr("tema", "theme") ? null : d.tema;
    this.dialogo({ titulo: t.t("definicoes"), largo: true, corpo: `
      <h3>${esc(t.t("tema"))} · ${esc(t.t("idioma"))}</h3>
      ${temaAtual !== null ? `<label class="def"><span>${esc(t.t("tema"))}</span><select data-def="tema"><option value="claro" ${d.tema === "claro" ? "selected" : ""}>${esc(t.t("claro"))}</option><option value="escuro" ${d.tema === "escuro" ? "selected" : ""}>${esc(t.t("escuro"))}</option><option value="sistema" ${d.tema === "sistema" ? "selected" : ""}>${esc(t.t("doSistema"))}</option></select></label>` : ""}
      <label class="def"><span>${esc(t.t("idioma"))}</span><select data-def="idioma">${Object.entries(NOMES_IDIOMAS).map(([k, v]) => `<option value="${k}" ${t.idioma === k ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>
      <label class="def"><span>${esc(t.t("tamanhoLetra"))}</span><select data-def="letra"><option value="pequena" ${d.letra === "pequena" ? "selected" : ""}>${esc(t.t("pequena"))}</option><option value="normal" ${d.letra === "normal" ? "selected" : ""}>${esc(t.t("normal"))}</option><option value="grande" ${d.letra === "grande" ? "selected" : ""}>${esc(t.t("grande"))}</option></select></label>
      <h3>${esc(t.t("conversasDef"))}</h3>${sw("enterEnvia", t.t("enterEnvia"))}${sw("duploClique", t.t("duploClique"))}${this.pode("presence") ? sw("aEscrever", t.t("enviarAEscrever")) : ""}
      <h3>${esc(t.t("notificacoes"))}</h3>${sw("notif", t.t("notifAmbiente"))}${sw("som", t.t("som"))}${sw("preverTexto", t.t("preverTexto"))}${this.pode("assignment") ? sw("soAtribuidas", t.t("soAtribuidas")) : ""}
      <h3>${esc(t.t("atalhos"))}</h3>${this.tabelaAtalhos()}`,
      botoes: [{ texto: t.t("ok"), primario: true }],
      aoAbrir: (dlg) => dlg.addEventListener("change", async (e) => {
        const el = e.target as HTMLInputElement | HTMLSelectElement; const k = el.dataset.def; if (!k) return;
        if (k === "idioma") { this.setAttribute("lang", el.value); return; }
        if (el instanceof HTMLSelectElement) (this.defs as unknown as Record<string, string>)[k] = el.value;
        else (this.defs as unknown as Record<string, boolean>)[k] = el.checked;
        if (k === "notif" && (el as HTMLInputElement).checked && typeof Notification !== "undefined" && Notification.permission !== "granted") {
          const p = await Notification.requestPermission().catch(() => "denied");
          if (p !== "granted") { (el as HTMLInputElement).checked = false; this.defs.notif = false; }
        }
        this.guardarDefs(); this.aplicarAparencia();
      }),
    });
  }
  private tabelaAtalhos(): string {
    const t = this.t;
    const mac = /Mac|iPhone|iPad/.test(navigator.platform ?? "");
    const k = (s: string) => s.split("+").map((x) => `<kbd>${esc(mac ? x.replace("Ctrl", "⌘").replace("Alt", "⌥").replace("Shift", "⇧") : x)}</kbd>`).join("");
    const l: [Chave, string][] = [["novaConversa", "Ctrl+Alt+N"], ["pesquisar", "Ctrl+Alt+/"], ["pesquisarNaConversa", "Ctrl+Alt+Shift+F"], ["conversaSeguinte", "Ctrl+Alt+Tab"], ["conversaAnterior", "Ctrl+Alt+Shift+Tab"], ["fecharEsc", "Esc"], ["marcarLidaNaoLida", "Ctrl+Alt+Shift+U"], ["silenciar", "Ctrl+Alt+Shift+M"], ["arquivarAtalho", "Ctrl+Alt+Shift+E"], ["fixarAtalho", "Ctrl+Alt+Shift+P"], ["apagarConversa", "Ctrl+Alt+Backspace"], ["perfil", "Ctrl+Alt+P"], ["definicoes", "Ctrl+Alt+,"], ["emojis", "Ctrl+Alt+E"], ["pesquisaAlargada", "Alt+K"], ["velocidadeVoz", "Shift+. / Shift+,"], ["editarUltima", "↑"]];
    return `<table class="atalhos">${l.map(([c, s]) => `<tr><td>${esc(t.t(c))}</td><td>${s.includes(" / ") ? s.split(" / ").map(k).join(" / ") : k(s)}</td></tr>`).join("")}</table>`;
  }
  private dialogoPerfil() {
    const t = this.t; const a = this.api?.agente();
    this.dialogo({ titulo: t.t("perfil"), corpo: `<div style="display:flex;align-items:center;gap:14px">${avatar(a?.name ?? "", { id: a?.id })}<div><b>${esc(a?.name ?? "—")}</b><div class="sub" style="color:var(--_tm)">${esc(a?.role ? t.t(`papel_${a.role}` as Chave) : "")}${this.api?.demo ? ` · ${esc(t.t("demo"))}` : ""}</div></div></div>`,
      botoes: [...(this.api?.demo ? [] : [{ texto: t.t("terminarSessao"), icone: "sair", acao: () => { void this.terminarSessao(); } } as BotaoDlg]), { texto: t.t("ok"), primario: true }] });
  }

  // ------------------------------------------------------------------ eventos do DOM (delegação)

  private ligarEventos() {
    const sr = this.sr;
    sr.addEventListener("click", (e) => this.aoClicar(e as MouseEvent));
    sr.addEventListener("dblclick", (e) => {
      const b = (e.target as HTMLElement).closest(".bolha") as HTMLElement | null;
      if (!b || !this.defs.duploClique || this.selecao || (e.target as HTMLElement).closest("button,a,.onda,input")) return;
      const m = this.acharMsg(b.closest(".m")?.getAttribute("data-id") ?? ""); if (m && !m.internal && !m.deleted && this.pode("reactions")) { window.getSelection()?.removeAllRanges(); void this.reagir(m, "❤️"); }
    });
    sr.addEventListener("contextmenu", (e) => {
      const li = (e.target as HTMLElement).closest("li")?.querySelector("[data-a=menu-conversa]") as HTMLElement | null;
      if (li && (e.target as HTMLElement).closest("[data-lista-sc]")) { e.preventDefault(); const c = this.conversas.get(li.dataset.id!); if (c) this.menu(li, this.itensConversa(c)); return; }
      const b = (e.target as HTMLElement).closest(".m") as HTMLElement | null;
      if (b && !(e.target as HTMLElement).closest("a")) { e.preventDefault(); const m = this.acharMsg(b.dataset.id!); if (m) this.menuMensagem(b.querySelector(".seta-msg") as HTMLElement ?? b, m); }
    });
    sr.addEventListener("input", (e) => {
      const el = e.target as HTMLElement;
      if (el.matches("[data-pesquisa]")) this.pesquisar((el as HTMLInputElement).value);
      else if (el.matches("[data-texto]")) this.aoEscrever();
      else if (el.matches("[data-pesq-contactos]")) void this.listarContactos((el as HTMLInputElement).value);
      else if (el.matches("[data-pesq-conversa]")) { const v = (el as HTMLInputElement).value; clearTimeout((el as HTMLElement & { _t?: ReturnType<typeof setTimeout> })._t); (el as HTMLElement & { _t?: ReturnType<typeof setTimeout> })._t = setTimeout(() => void this.pesquisarConversa(v), 250); }
    });
    sr.addEventListener("change", (e) => {
      const el = e.target as HTMLInputElement;
      if (el.matches("[data-ficheiro]") && el.files?.length) { this.ficheirosEscolhidos(Array.from(el.files)); el.value = ""; }
      else if (el.matches("[data-a=silenciar-painel]")) { const c = this.aberta ? this.conversas.get(this.aberta) : null; if (c) void this.mudarConversa(c, { mutedUntil: el.checked ? -1 : null }).then(() => this.renderPainel()); }
    });
    sr.addEventListener("submit", (e) => {
      const f = e.target as HTMLFormElement;
      if (f.matches("[data-form-num]")) { e.preventDefault(); const v = (f.querySelector("[data-num]") as HTMLInputElement).value; if (v.replace(/\D/g, "").length >= 8) void this.abrirPorNumero(v); else { const msg = this.$("[data-num-msg]"); if (msg) msg.textContent = this.t.t("naoEstaNoWhatsapp"); } }
    });
    sr.addEventListener("keydown", (e) => this.aoTecla(e as KeyboardEvent));
    sr.addEventListener("paste", (e) => {
      const ev = e as ClipboardEvent;
      if (!(ev.target as HTMLElement).matches?.("[data-texto]")) return;
      const fs = Array.from(ev.clipboardData?.files ?? []);
      if (fs.length && !this.modoNota) { e.preventDefault(); this.ficheirosEscolhidos(fs); }
    });
    // largar ficheiros em cima da conversa
    let fora: ReturnType<typeof setTimeout> | null = null;
    sr.addEventListener("dragover", (e) => {
      const ev = e as DragEvent; if (!this.aberta || !ev.dataTransfer?.types.includes("Files") || this.modoNota) return;
      if (!(ev.target as HTMLElement).closest?.(".col-conversa")) return;
      e.preventDefault(); const l = this.$("[data-largar]"); if (l) l.hidden = false;
      if (fora) clearTimeout(fora); fora = setTimeout(() => { const x = this.$("[data-largar]"); if (x) x.hidden = true; }, 200);
    });
    sr.addEventListener("drop", (e) => {
      const ev = e as DragEvent; if (!this.aberta || !ev.dataTransfer?.files.length) return;
      if (!(ev.target as HTMLElement).closest?.(".col-conversa")) return;
      e.preventDefault(); const l = this.$("[data-largar]"); if (l) l.hidden = true;
      if (!this.bloqueioCompositor(this.conversas.get(this.aberta))) this.ficheirosEscolhidos(Array.from(ev.dataTransfer.files));
    });
    // telemóvel: premir sem largar (menu da conversa / selecionar mensagem) e deslizar a bolha para responder
    sr.addEventListener("pointerdown", (e) => {
      const ev = e as PointerEvent; if (ev.pointerType === "mouse") return;
      const alvo = (ev.target as HTMLElement).closest(".linha, .m") as HTMLElement | null; if (!alvo) return;
      const t = setTimeout(() => {
        this.premir = null;
        if (alvo.classList.contains("linha")) { const c = this.conversas.get(alvo.dataset.id!); if (c) { navigator.vibrate?.(20); this.menu(alvo, this.itensConversa(c)); } }
        else { const id = alvo.dataset.id!; navigator.vibrate?.(20); if (!this.selecao) this.selecao = new Set(); this.selecao.add(id); this.renderCabecalho(); this.renderMensagens("manter"); }
        alvo.dataset.premido = "1";
      }, 520);
      this.premir = { t, x: ev.clientX, y: ev.clientY, alvo };
      if (alvo.classList.contains("m") && !this.selecao) this.deslizar = { x: ev.clientX, y: ev.clientY, id: alvo.dataset.id!, el: alvo.querySelector(".bolha") as HTMLElement };
    });
    sr.addEventListener("pointermove", (e) => {
      const ev = e as PointerEvent;
      if (this.premir && Math.hypot(ev.clientX - this.premir.x, ev.clientY - this.premir.y) > 10) { clearTimeout(this.premir.t); this.premir = null; }
      if (this.deslizar) { const dx = ev.clientX - this.deslizar.x; if (Math.abs(ev.clientY - this.deslizar.y) > 30) { this.deslizar.el.style.transform = ""; this.deslizar = null; return; } if (dx > 0) this.deslizar.el.style.transform = `translateX(${Math.min(80, dx)}px)`; }
    });
    const soltar = () => {
      if (this.premir) { clearTimeout(this.premir.t); this.premir = null; }
      if (this.deslizar) {
        const tr = this.deslizar.el.style.transform; const dx = Number(tr.match(/[\d.]+/)?.[0] ?? 0);
        this.deslizar.el.style.transform = "";
        if (dx >= 60) { const m = this.acharMsg(this.deslizar.id); if (m && !m.internal && !m.deleted && this.pode("enviar")) this.responder(m); }
        this.deslizar = null;
      }
    };
    sr.addEventListener("pointerup", soltar); sr.addEventListener("pointercancel", soltar);
  }

  private aoClicar(e: MouseEvent) {
    const alvo = (e.target as HTMLElement).closest("[data-a]") as HTMLElement | null;
    if (!alvo) return;
    if (alvo.dataset.premido) { delete alvo.dataset.premido; e.preventDefault(); return; }
    const a = alvo.dataset.a; const id = alvo.dataset.id ?? "";
    if (!a) return;
    const c = this.aberta ? this.conversas.get(this.aberta) : undefined;
    switch (a) {
      case "bolha": this.bolhaAberta = !this.bolhaAberta; this.raiz.classList.toggle("fechada", !this.bolhaAberta); this.renderBolha(); if (this.bolhaAberta) setTimeout(() => this.medir(), 0); break;
      case "trilho-conversas": this.fecharPainel(); (this.$("[data-pesquisa]") as HTMLElement)?.focus(); break;
      case "definicoes": this.dialogoDefinicoes(); break;
      case "perfil": this.dialogoPerfil(); break;
      case "nova": this.sobreLista = "nova"; this.renderColunaLista(); break;
      case "fechar-sobre": this.sobreLista = null; this.renderColunaLista(); break;
      case "menu-lista": this.menu(alvo, [
        { texto: this.t.t("mensagensFavoritas"), icone: "estrela", acao: () => this.abrirPainel("favoritas-todas") },
        { texto: this.t.t("marcarTodasLidas"), icone: "lida", acao: () => { for (const x of this.conversas.values()) if (x.unread || x.markedUnread) void this.alternarLida(x); } },
        { texto: this.t.t("definicoes"), icone: "definicoes", acao: () => this.dialogoDefinicoes() },
        ...(this.api && !this.api.demo ? [{ sep: true }, { texto: this.t.t("terminarSessao"), icone: "sair", acao: () => void this.terminarSessao() }] : []),
      ]); break;
      case "filtro": this.filtro = alvo.dataset.f ?? "todas"; this.renderPastilhas(); this.renderLista(); (this.$(`[data-a=filtro][data-f="${CSS_escape(this.filtro)}"]`) as HTMLElement)?.focus(); break;
      case "ver-arquivadas": this.verArquivadas = true; this.renderLista(); void this.carregarLista(true, true).catch(() => undefined); (this.$("[data-a=sair-arquivadas]") as HTMLElement)?.focus(); break;
      case "sair-arquivadas": this.verArquivadas = false; this.renderLista(); break;
      case "abrir": void this.abrir(id); break;
      case "abrir-msg": { const chat = alvo.dataset.chat!; if (this.painel?.startsWith("favoritas-todas")) this.painel = null; if (this.aberta === chat) void this.irPara(id); else void this.abrir(chat, { msg: id }); break; }
      case "abrir-numero": void this.abrirPorNumero(alvo.dataset.num ?? ""); break;
      case "menu-conversa": { const x = this.conversas.get(id); if (x) this.menu(alvo, this.itensConversa(x)); break; }
      case "menu-cab": if (c) this.menu(alvo, this.itensConversa(c, true)); break;
      case "fechar-conversa": if (this.largura === "estreita" && history.state?.ztCaixa) history.back(); else this.fecharConversa(); break;
      case "dados-contacto": this.painel === "contacto" ? this.fecharPainel() : this.abrirPainel("contacto"); break;
      case "pesquisar-conversa": this.abrirPainel("pesquisa"); break;
      case "fechar-painel": if (this.largura === "estreita" && history.state?.ztCaixa === "painel") history.back(); else this.fecharPainel(); break;
      case "favoritas-conversa": this.abrirPainel("favoritas"); break;
      case "galeria": this.abrirPainel("galeria"); break;
      case "aba-galeria": void this.renderGaleria(alvo.dataset.aba ?? "media"); break;
      case "atribuir": if (c) this.menu(alvo, this.itensAtribuir(c)); break;
      case "estado": if (c) this.menu(alvo, this.itensEstado(c)); break;
      case "etiquetar-painel": if (c) this.menu(alvo, this.itensEtiquetas(c)); break;
      case "guardar-nota": {
        const ta = this.$("[data-nova-nota]") as HTMLTextAreaElement | null; const v = ta?.value.trim(); if (!v || !c || !this.api) break;
        void this.api.criarNota(c.id, v, novaChave()).then((n) => { const l = this.notas.get(c.id) ?? []; if (!l.some((x) => x.id === n.id)) l.push(n); this.notas.set(c.id, l); this.juntarNotas(c.id); this.renderPainel(); }).catch((er) => this.erro(er, "internal-notes"));
        break;
      }
      case "apagar-nota": { const m = this.acharMsg(id) ?? (c ? { id, chatId: c.id } as Mensagem : undefined); if (m) void this.apagarNota(m); break; }
      case "bloquear-painel": if (c) { if (c.blocked) void this.bloquear(c, false).then(() => this.renderPainel()); else this.confirmar(this.t.t("confirmarBloquear", { nome: nomeConversa(c) }), this.t.t("bloquear"), async () => { await this.bloquear(c, true); this.renderPainel(); }); } break;
      case "apagar-conversa-painel": if (c) this.itensConversa(c, true).find((x) => x.texto === this.t.t("apagarConversa"))?.acao?.(); break;
      case "editar-nota-negocio": {
        if (!c || !this.api?.guardarNotaNegocio) break;
        const atual = (this.$("[data-nota-negocio]") as HTMLElement & { _tx?: string } | null)?._tx ?? "";
        this.dialogo({ titulo: this.t.t("notaContacto"), corpo: `<textarea class="campo" data-tx style="width:100%" maxlength="4000" aria-label="${ea(this.t.t("notaContacto"))}">${esc(atual)}</textarea>`,
          botoes: [{ texto: this.t.t("cancelar") }, { texto: this.t.t("guardar"), primario: true, acao: (d) => { const v = (d.querySelector("[data-tx]") as HTMLTextAreaElement).value; void this.api?.guardarNotaNegocio?.(c.id, v).then(() => this.renderPainel()).catch((er) => this.erro(er, "business-note")); } }] });
        break;
      }
      case "antigas": void this.carregarAntigas(); break;
      case "ir-fim": { const ar = this.$("[data-area]"); if (ar) ar.scrollTop = ar.scrollHeight; this.novasAbaixo = 0; this.renderIrFim(); this.marcarLidaAberta(); break; }
      case "ir-citacao": void this.irPara(id); break;
      case "ir-fixada": { const fix = (this.msgs.get(this.aberta ?? "") ?? []).filter((m) => m.pinned && !m.deleted); void this.irPara(id); if (fix.length > 1) { this.fixadaIdx++; this.renderFixadas(); } break; }
      case "menu-msg": { const m = this.acharMsg(id); if (m) this.menuMensagem(alvo, m); break; }
      case "reagir-rapido": { const m = this.acharMsg(id); if (m) this.barraReacoes(alvo, m); break; }
      case "ver-reacoes": { const m = this.acharMsg(id); if (m) this.dialogoReacoes(m); break; }
      case "ver-media": this.visor(id); break;
      case "descarregar": { const m = this.acharMsg(id); if (m) void this.descarregar(m); break; }
      case "tocar": void this.tocar(id); break;
      case "velocidade": this.velocidade(); break;
      case "saltar-audio": {
        if (this.aTocar?.id !== id || !this.audio) { void this.tocar(id); break; }
        const r = alvo.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
        if (isFinite(this.audio.duration)) this.audio.currentTime = p * this.audio.duration;
        break;
      }
      case "votar": {
        const m = this.acharMsg(id); if (!m?.poll || !this.api) break;
        const op = alvo.dataset.op!;
        const atuais = m.poll.options.filter((o) => o.mine).map((o) => o.name);
        const novas = m.poll.multiple ? (atuais.includes(op) ? atuais.filter((x) => x !== op) : [...atuais, op]) : (atuais.includes(op) ? [] : [op]);
        for (const o of m.poll.options) { if (o.mine && !novas.includes(o.name)) { o.votes--; o.mine = false; } else if (!o.mine && novas.includes(o.name)) { o.votes++; o.mine = true; } }
        this.renderMensagens("manter");
        this.api.votar(id, novas).catch((er) => this.erro(er, "polls"));
        break;
      }
      case "ver-votos": { const m = this.acharMsg(id); if (m?.poll) this.dialogo({ titulo: m.poll.name, corpo: m.poll.options.map((o) => `<h3>${esc(o.name)} · ${esc(this.t.t("votos", { n: o.votes }))}</h3>${(o.voters ?? []).map((v) => `<div class="part">${avatar(v, { tam: "ap" })}${esc(v)}</div>`).join("")}`).join(""), botoes: [{ texto: this.t.t("ok"), primario: true }] }); break; }
      case "ver-lista": { const m = this.acharMsg(id); const l = m?.interactive?.list; if (l) this.dialogo({ titulo: l.button || this.t.t("opcoesLista"), corpo: l.sections.map((s) => `${s.title ? `<h3>${esc(s.title)}</h3>` : ""}${s.rows.map((r) => `<div class="part" style="display:block"><b>${esc(r.title)}</b>${r.description ? `<div style="color:var(--_tm);font-size:.88em">${esc(r.description)}</div>` : ""}</div>`).join("")}`).join(""), botoes: [{ texto: this.t.t("ok"), primario: true }] }); break; }
      case "falha": { const m = this.acharMsg(id); if (m) this.menuFalha(alvo, m); break; }
      case "alternar-sel": {
        if (!this.selecao) break; if ((e.target as HTMLElement).closest("a,audio,video")) break;
        const mid = alvo.dataset.id!; if (this.selecao.has(mid)) this.selecao.delete(mid); else this.selecao.add(mid);
        this.renderCabecalho(); this.renderMensagens("manter"); break;
      }
      case "sair-sel": this.selecao = null; this.renderCabecalho(); this.renderMensagens("manter"); break;
      case "sel-reencaminhar": this.dialogoReencaminhar(this.selecionadas()); break;
      case "sel-favoritar": for (const m of this.selecionadas()) if (!m.starred) void this.alternar(m, "starred"); this.selecao = null; this.renderCabecalho(); this.renderMensagens("manter"); break;
      case "sel-copiar": this.copiar(this.selecionadas().map((m) => m.text ?? "").filter(Boolean).join("\n")); this.selecao = null; this.renderCabecalho(); this.renderMensagens("manter"); break;
      case "sel-apagar": { const s = this.selecionadas(); if (s.length) this.dialogoApagar(s); break; }
      case "modo-resposta": this.modoNota = false; this.renderCompositor(); this.focarTexto(); break;
      case "modo-nota": this.modoNota = true; this.resposta = null; this.renderCompositor(); this.focarTexto(); break;
      case "cancelar-resposta": this.resposta = null; this.renderCompositor(); this.focarTexto(); break;
      case "cancelar-edicao": this.editando = null; this.renderCompositor(); this.focarTexto(); break;
      case "anexar": this.menuAnexos(alvo); break;
      case "emojis": this.painelEmojis(alvo, (em) => this.inserirTexto(em)); break;
      case "enviar": void this.enviarTexto(); break;
      case "gravar": void this.gravar(); break;
      case "descartar-voz": this.pararGravacao(true); break;
      case "pausar-voz": this.pausarGravacao(); break;
      case "enviar-voz": this.pararGravacao(false); break;
      case "sugestao": void this.escolherSugestao(Number(alvo.dataset.i)); break;
      case "entrar-outra-vez": this.sessaoTerminou = false; void this.parar().then(() => this.iniciar()); break;
    }
  }

  private selecionadas(): Mensagem[] { return [...(this.selecao ?? [])].map((id) => this.acharMsg(id)).filter(Boolean) as Mensagem[]; }

  private dialogoReacoes(m: Mensagem) {
    const t = this.t;
    this.dialogo({ titulo: t.t("reacoes"), corpo: m.reactions.map((r) => `<div class="part">${avatar(r.byName ?? r.by, { tam: "am", id: r.by })}<span style="flex:1">${esc(r.fromMe ? t.t("voce") : (r.byName ?? formatarNumero(r.by)))}${r.fromMe ? `<br><button class="lnk" data-tirar style="font-size:.85em">${esc(t.t("tocarParaRemover"))}</button>` : ""}</span><span style="font-size:1.5em">${esc(r.emoji)}</span></div>`).join(""),
      botoes: [{ texto: t.t("ok"), primario: true }],
      aoAbrir: (d) => d.addEventListener("click", (e) => { if ((e.target as HTMLElement).closest("[data-tirar]")) { const minha = m.reactions.find((r) => r.fromMe); this.fecharCamada(); if (minha) void this.reagir(m, minha.emoji); } }) });
  }

  private aoTecla(e: KeyboardEvent) {
    const alvo = e.target as HTMLElement;
    const ctrl = e.ctrlKey || e.metaKey;
    const atalhos = (this.atr("atalhos", "shortcuts") ?? "on") !== "off";
    // compositor
    if (alvo.matches?.("[data-texto]")) {
      const ta = alvo as HTMLTextAreaElement;
      if (this.sugest) {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); this.sugest.sel = (this.sugest.sel + (e.key === "ArrowDown" ? 1 : -1) + this.sugest.itens.length) % this.sugest.itens.length; this.renderSugestoes(); return; }
        if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); void this.escolherSugestao(this.sugest.sel); return; }
        if (e.key === "Escape") { e.preventDefault(); this.sugest = null; this.renderSugestoes(); return; }
      }
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing && this.defs.enterEnvia && this.largura !== "estreita") { e.preventDefault(); void this.enviarTexto(); return; }
      if (e.key === "Escape" && (this.resposta || this.editando)) { e.preventDefault(); this.resposta = null; this.editando = null; this.renderCompositor(); this.focarTexto(); return; }
      if (e.key === "ArrowUp" && !ta.value && this.aberta && this.pode("edit")) {
        const ult = [...(this.msgs.get(this.aberta) ?? [])].reverse().find((m) => m.fromMe && m.type === "text" && !m.internal && !m.deleted && Date.now() - Date.parse(m.timestamp) < 15 * 60_000 && m.status !== "falhou" && m.status !== "pendente");
        if (ult) { e.preventDefault(); this.editar(ult); return; }
      }
    }
    // lista: setas
    if (alvo.matches?.("[data-pesquisa]") || alvo.matches?.(".linha")) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const linhas = Array.from(this.sr.querySelectorAll(".linha")) as HTMLElement[];
        const i = linhas.indexOf(alvo);
        const j = e.key === "ArrowDown" ? i + 1 : i - 1;
        if (j >= 0 && j < linhas.length) { e.preventDefault(); linhas[j].focus(); }
        else if (j < 0 && i === 0) { e.preventDefault(); (this.$("[data-pesquisa]") as HTMLElement)?.focus(); }
        return;
      }
      if (e.key === "Enter" && alvo.matches("[data-pesquisa]")) { const p = this.sr.querySelector(".linha") as HTMLElement | null; if (p) { e.preventDefault(); void this.abrir(p.dataset.id!); } return; }
    }
    if (alvo.matches?.(".onda") && (e.key === "ArrowRight" || e.key === "ArrowLeft") && this.audio && this.aTocar?.id === alvo.dataset.id) { e.preventDefault(); this.audio.currentTime = Math.max(0, this.audio.currentTime + (e.key === "ArrowRight" ? 5 : -5)); return; }
    if (alvo.matches?.(".onda") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); void this.tocar(alvo.dataset.id!); return; }
    // Esc: fecha o que está por cima
    if (e.key === "Escape") {
      if (this.camada()?.children.length) { e.preventDefault(); this.fecharCamada(); return; }
      if (this.gravacao) { e.preventDefault(); this.pararGravacao(true); return; }
      if (this.selecao) { e.preventDefault(); this.selecao = null; this.renderCabecalho(); this.renderMensagens("manter"); return; }
      if (this.sobreLista) { e.preventDefault(); this.sobreLista = null; this.renderColunaLista(); return; }
      if (this.painel) { e.preventDefault(); this.fecharPainel(); return; }
      if (this.pesquisa && alvo.matches?.("[data-pesquisa]")) { e.preventDefault(); (alvo as HTMLInputElement).value = ""; this.pesquisar(""); return; }
      if (this.aberta) { e.preventDefault(); this.fecharConversa(); return; }
    }
    if (!atalhos) return;
    const c = this.aberta ? this.conversas.get(this.aberta) : undefined;
    const code = e.code;
    if (e.shiftKey && !ctrl && !e.altKey && (code === "Period" || code === "Comma") && this.aTocar?.aTocar && !alvo.matches?.("input,textarea")) { e.preventDefault(); this.velocidade(code === "Period" ? 1 : -1); return; }
    if (e.altKey && !ctrl && code === "KeyK") { e.preventDefault(); (this.$("[data-pesquisa]") as HTMLElement)?.focus(); return; }
    if (!(ctrl && e.altKey)) return;
    const s = e.shiftKey;
    const agir = (f: () => void) => { e.preventDefault(); e.stopPropagation(); f(); };
    if (!s && code === "KeyN" && this.pode("enviar")) return agir(() => { this.sobreLista = "nova"; this.renderColunaLista(); });
    if (!s && (code === "Slash" || e.key === "/")) return agir(() => (this.$("[data-pesquisa]") as HTMLElement)?.focus());
    if (s && code === "KeyF" && c) return agir(() => this.abrirPainel("pesquisa"));
    if (code === "Tab") return agir(() => {
      const l = this.visiveis(); if (!l.length) return;
      const i = l.findIndex((x) => x.id === this.aberta);
      const j = i < 0 ? 0 : (i + (s ? -1 : 1) + l.length) % l.length;
      void this.abrir(l[j].id);
    });
    if (s && code === "KeyU" && c) return agir(() => void this.alternarLida(c));
    if (s && code === "KeyM" && c && this.pode("mute")) return agir(() => void this.mudarConversa(c, { mutedUntil: c.mutedUntil ? null : -1 }));
    if (s && code === "KeyE" && c) return agir(() => void this.mudarConversa(c, { archived: !c.archived }));
    if (s && code === "KeyP" && c) return agir(() => void this.mudarConversa(c, { pinned: !c.pinned }));
    if (!s && code === "Backspace" && c && this.pode("delete-chat")) return agir(() => this.itensConversa(c, true).find((x) => x.texto === this.t.t("apagarConversa"))?.acao?.());
    if (!s && code === "KeyP") return agir(() => this.dialogoPerfil());
    if (!s && code === "Comma") return agir(() => this.dialogoDefinicoes());
    if (!s && code === "KeyE" && c) return agir(() => { const b = this.$("[data-a=emojis]"); if (b) this.painelEmojis(b, (em) => this.inserirTexto(em)); });
  }
}

interface Sugest { tipo: "/" | "@"; itens: { id: string; titulo: string; sub?: string; valor: string }[]; sel: number }
interface BotaoDlg { texto: string; primario?: boolean; perigo?: boolean; icone?: string; acao?: (dlg: HTMLElement) => void | boolean }

function ordemEstado(s: string): number { return ({ falhou: -1, pendente: 0, agendada: 0, enviada: 1, recebida: 1, entregue: 2, lida: 3, ouvida: 4 } as Record<string, number>)[s] ?? 0; }
function CSS_escape(s: string): string { const g = globalThis as unknown as { CSS?: { escape?: (x: string) => string } }; return g.CSS?.escape ? g.CSS.escape(s) : s.replace(/["\\]/g, "\\$&"); }
