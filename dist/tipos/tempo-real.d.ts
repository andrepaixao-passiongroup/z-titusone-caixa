/**
 * Tempo real por SSE: `GET /v2/instances/{id}/events/stream`, lido com `fetch` (manda o Authorization e o Last-Event-ID,
 * e vê os batimentos `: heartbeat` que o EventSource esconde). Volta a ligar com espera crescente e aleatória,
 * recupera o que faltou pelo Last-Event-ID e, com `410 CURSOR_EXPIRED`, reconcilia e liga sem cursor.
 * Se o fluxo não passar (proxies), usa o bilhete `POST /events/stream-ticket` e, em último caso, `GET /events?after=` de 5 em 5 s.
 */
import type { Evento } from "./tipos.js";
export interface BlocoSSE {
    id?: string;
    event?: string;
    data: string;
}
/** Analisa um pedaço de texto SSE. Devolve os eventos completos e o que sobrou (incompleto). */
export declare function analisarSSE(buffer: string): {
    eventos: BlocoSSE[];
    resto: string;
    batimento: boolean;
};
/** Espera antes de voltar a ligar: 1 s, 2 s, 4 s… até 30 s, com variação aleatória. */
export declare function esperaReligar(tentativa: number, aleatorio?: () => number): number;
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
    guardar?: {
        obter(): number;
        definir(n: number): void;
    };
    silencioMaximoMs?: number;
}
export declare class TempoReal {
    private o;
    ultimoId: number;
    private tentativas;
    private falhasSeguidas;
    private ativo;
    private ctrl;
    private relogio;
    private vigia;
    private usarBilhete;
    private modoSondagemAte;
    private vistos;
    constructor(o: OpcoesTempoReal);
    iniciar(): void;
    parar(): void;
    /** Força uma nova ligação já (ex.: o browser voltou a ter rede). */
    religarJa(): void;
    private agendar;
    private entregar;
    private armarVigia;
    private ligar;
    private sondar;
}
