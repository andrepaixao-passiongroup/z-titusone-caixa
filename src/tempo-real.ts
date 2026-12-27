/**
 * Tempo real por SSE: `GET /v2/instances/{id}/events/stream`, lido com `fetch` (manda o Authorization e o Last-Event-ID,
 * e vê os batimentos `: heartbeat` que o EventSource esconde). Volta a ligar com espera crescente e aleatória,
 * recupera o que faltou pelo Last-Event-ID e, com `410 CURSOR_EXPIRED`, reconcilia e liga sem cursor.
 * Se o fluxo não passar (proxies), usa o bilhete `POST /events/stream-ticket` e, em último caso, `GET /events?after=` de 5 em 5 s.
 */
import type { Evento } from "./tipos.js";

export interface BlocoSSE { id?: string; event?: string; data: string }

/** Analisa um pedaço de texto SSE. Devolve os eventos completos e o que sobrou (incompleto). */
export function analisarSSE(buffer: string): { eventos: BlocoSSE[]; resto: string; batimento: boolean } {
  const eventos: BlocoSSE[] = [];
  let batimento = false;
  const t = buffer.replace(/\r\n?/g, "\n");
  const blocos = t.split("\n\n");
  const resto = blocos.pop() ?? "";
  for (const b of blocos) {
    let id: string | undefined, event: string | undefined; const dados: string[] = [];
    for (const linha of b.split("\n")) {
      if (!linha) continue;
      if (linha.startsWith(":")) { batimento = true; continue; }
      const i = linha.indexOf(":");
      const campo = i === -1 ? linha : linha.slice(0, i);
      let valor = i === -1 ? "" : linha.slice(i + 1);
      if (valor.startsWith(" ")) valor = valor.slice(1);
      if (campo === "id") id = valor; else if (campo === "event") event = valor; else if (campo === "data") dados.push(valor);
    }
    if (dados.length || event) eventos.push({ id, event, data: dados.join("\n") });
  }
  return { eventos, resto, batimento };
}

/** Espera antes de voltar a ligar: 1 s, 2 s, 4 s… até 30 s, com variação aleatória. */
export function esperaReligar(tentativa: number, aleatorio = Math.random): number {
  const base = Math.min(30_000, 1000 * 2 ** Math.max(0, tentativa));
  return Math.round(base * (0.5 + aleatorio() * 0.5));
}

export interface OpcoesTempoReal {
  urlFluxo: () => string;
  token: () => Promise<string>;
  /** Bilhete para quem não pode mandar cabeçalhos. Devolve null se a API não o tiver. */
  bilhete?: () => Promise<string | null>;
  sondar?: (after: number) => Promise<Evento[]>;
  reconciliar?: () => Promise<void>;
  aoEvento: (e: Evento) => void;
  aoEstado: (estado: "ligado" | "a-ligar" | "desligado") => void;
  fetch?: typeof fetch;
  guardar?: { obter(): number; definir(n: number): void };
  silencioMaximoMs?: number;
}

export class TempoReal {
  ultimoId = 0;
  private tentativas = 0;
  private falhasSeguidas = 0;
  private ativo = false;
  private ctrl: AbortController | null = null;
  private relogio: ReturnType<typeof setTimeout> | null = null;
  private vigia: ReturnType<typeof setTimeout> | null = null;
  private usarBilhete = false;
  private modoSondagemAte = 0;
  private vistos = new Set<number>();

  constructor(private o: OpcoesTempoReal) { this.ultimoId = o.guardar?.obter() ?? 0; }

  iniciar(): void { if (this.ativo) return; this.ativo = true; void this.ligar(); }
  parar(): void {
    this.ativo = false;
    this.ctrl?.abort(); this.ctrl = null;
    if (this.relogio) clearTimeout(this.relogio);
    if (this.vigia) clearTimeout(this.vigia);
    this.o.aoEstado("desligado");
  }
  /** Força uma nova ligação já (ex.: o browser voltou a ter rede). */
  religarJa(): void { if (!this.ativo) return; this.tentativas = 0; this.ctrl?.abort(); if (this.relogio) clearTimeout(this.relogio); void this.ligar(); }

  private agendar(ms?: number): void {
    if (!this.ativo) return;
    if (this.relogio) clearTimeout(this.relogio);
    const espera = ms ?? esperaReligar(this.tentativas++);
    this.relogio = setTimeout(() => void this.ligar(), espera);
  }

  private entregar(b: BlocoSSE): void {
    let corpo: Record<string, unknown> = {};
    try { corpo = b.data ? JSON.parse(b.data) : {}; } catch { corpo = { raw: b.data }; }
    const seq = Number(b.id ?? corpo.sequence ?? 0);
    if (seq) {
      if (this.vistos.has(seq)) return; // repetido (reenvio depois de religar)
      this.vistos.add(seq); if (this.vistos.size > 2000) this.vistos = new Set([...this.vistos].slice(-1000));
      if (seq > this.ultimoId) { this.ultimoId = seq; this.o.guardar?.definir(seq); }
    }
    const dados = (corpo.data && typeof corpo.data === "object" ? corpo.data : corpo) as Record<string, unknown>;
    this.o.aoEvento({ id: String(corpo.id ?? b.id ?? ""), sequence: seq, type: String(b.event ?? corpo.type ?? "message"), data: dados, occurredAt: corpo.occurredAt as string | undefined });
  }

  private armarVigia(): void {
    if (this.vigia) clearTimeout(this.vigia);
    this.vigia = setTimeout(() => { this.ctrl?.abort(); }, this.o.silencioMaximoMs ?? 60_000);
  }

  private async ligar(): Promise<void> {
    if (!this.ativo) return;
    if (Date.now() < this.modoSondagemAte && this.o.sondar) return this.sondar();
    this.o.aoEstado("a-ligar");
    const f = this.o.fetch ?? fetch.bind(globalThis);
    const ctrl = new AbortController(); this.ctrl = ctrl;
    try {
      let url = this.o.urlFluxo();
      const cab: Record<string, string> = { Accept: "text/event-stream" };
      if (this.usarBilhete && this.o.bilhete) {
        const b = await this.o.bilhete();
        if (!b) this.usarBilhete = false;
        else url += `${url.includes("?") ? "&" : "?"}ticket=${encodeURIComponent(b)}${this.ultimoId ? `&after=${this.ultimoId}` : ""}`;
      }
      if (!this.usarBilhete) cab.Authorization = `Bearer ${await this.o.token()}`;
      if (this.ultimoId) cab["Last-Event-ID"] = String(this.ultimoId);
      this.armarVigia();
      const r = await f(url, { headers: cab, signal: ctrl.signal, cache: "no-store" as RequestCache });
      if (r.status === 410) {
        // O cursor saiu da retenção: reconciliar pelo REST e ligar sem cursor.
        this.ultimoId = 0; this.vistos.clear(); this.o.guardar?.definir(0);
        await this.o.reconciliar?.().catch(() => undefined);
        return this.agendar(50);
      }
      if (r.status === 401 || r.status === 403) {
        const corpo = await r.json().catch(() => ({})) as { code?: string };
        if (corpo.code === "TICKET_REQUIRED" && this.o.bilhete) { this.usarBilhete = true; return this.agendar(50); }
        throw new Error(`HTTP ${r.status}`);
      }
      if (!r.ok || !r.body) throw new Error(`HTTP ${r.status}`);
      this.tentativas = 0; this.falhasSeguidas = 0;
      this.o.aoEstado("ligado");
      const leitor = r.body.getReader();
      const dec = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done } = await leitor.read();
        if (done) break;
        this.armarVigia();
        buffer += dec.decode(value, { stream: true });
        const { eventos, resto } = analisarSSE(buffer);
        buffer = resto;
        for (const e of eventos) this.entregar(e);
      }
      // O servidor fechou (os 30 min, ou atualização): voltar a ligar logo, com cursor.
      if (this.vigia) clearTimeout(this.vigia);
      this.o.aoEstado("a-ligar");
      return this.agendar(esperaReligar(0));
    } catch (e) {
      if (this.vigia) clearTimeout(this.vigia);
      if (!this.ativo) return;
      this.falhasSeguidas++;
      // Proxies que cortam o fluxo com cabeçalhos: tentar o bilhete; depois, sondagem por uns tempos.
      if (this.falhasSeguidas === 2 && this.o.bilhete && !this.usarBilhete) this.usarBilhete = true;
      if (this.falhasSeguidas >= 4 && this.o.sondar) { this.modoSondagemAte = Date.now() + 60_000; this.falhasSeguidas = 0; }
      this.o.aoEstado("a-ligar");
      void e;
      return this.agendar();
    }
  }

  private async sondar(): Promise<void> {
    if (!this.ativo) return;
    const visivel = typeof document === "undefined" || document.visibilityState !== "hidden";
    if (visivel) {
      try {
        const evs = await this.o.sondar!(this.ultimoId);
        this.o.aoEstado("ligado");
        for (const e of evs) this.entregar({ id: String(e.sequence), event: e.type, data: JSON.stringify(e) });
      } catch (e) {
        if ((e as { status?: number }).status === 410) { this.ultimoId = 0; this.o.guardar?.definir(0); await this.o.reconciliar?.().catch(() => undefined); }
      }
    }
    this.agendar(Date.now() < this.modoSondagemAte ? 5000 : 50);
  }
}
