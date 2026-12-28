import { type Agente, type ApiCaixa, type Contacto, type Conversa, type EnvioNovo, type EstadoConversa, type EstadoEnvio, type Etiqueta, type Evento, type Interativo, type Mensagem, type NotaInterna, type Pagina, type RespostaRapida, type Sessao, type Sondagem, type TipoMensagem } from "./tipos.js";
type Obj = Record<string, unknown>;
export declare function normalizarEstado(v: unknown, fromMe?: boolean): EstadoEnvio;
export declare function normalizarTipo(v: unknown): TipoMensagem;
/** `interactive` da API v2 (botões, lista, modelo, native flow, carrossel) → modelo da caixa. As respostas (`kind: "reply"`) não têm corpo próprio. */
export declare function normalizarInterativo(v: unknown): Interativo | null;
/** `poll` da API (`question`, `options[{name}]`, `maxSelections`) ou já com votos (`name`, `options[{name, votes}]`) → sondagem da caixa. */
export declare function normalizarSondagem(v: unknown): Sondagem | null;
export declare function normalizarMensagem(raw: unknown): Mensagem;
export declare function normalizarConversa(raw: unknown): Conversa;
export declare function normalizarSessao(raw: unknown): Sessao;
/** `Retry-After` em segundos ou em data HTTP → Date. */
export declare function lerRetryAfter(v: string | null | undefined, agora?: number): Date | null;
export declare function novaChave(): string;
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
export declare class ApiZt implements ApiCaixa {
    private o;
    readonly demo = false;
    private sessao;
    private renovar;
    private aRenovar;
    private objetos;
    private f;
    private tr;
    constructor(o: OpcoesApi);
    get base(): string;
    get instancia(): string;
    agente(): Agente | null;
    escopos(): string[];
    /** Pede (ou renova) a sessão ao servidor do site. */
    obterSessao(): Promise<Sessao>;
    /** Modo iframe: a sessão chega de fora. */
    definirSessao(s: Sessao): void;
    private agendarRenovacao;
    /** Renova 2 min antes do fim: primeiro na API (`POST /v2/embed-sessions/refresh`, até `refreshUntil`), depois no servidor do site. */
    renovarSessao(): Promise<void>;
    /** «Terminar sessão»: revoga a sessão na API (corta logo o fluxo SSE) e esquece o token. */
    revogar(): Promise<void>;
    private terminouSessao;
    iniciar(): Promise<void>;
    terminar(): Promise<void>;
    private token;
    /** Pedido à API v2 com o token de sessão; renova uma vez se der 401. */
    pedido<T = unknown>(metodo: string, caminho: string, op?: {
        corpo?: unknown;
        consulta?: Record<string, unknown>;
        chave?: string;
        cabecalhos?: Record<string, string>;
        bruto?: boolean;
        binario?: Blob;
    }, repetiu?: boolean): Promise<T>;
    capacidades(): Promise<Set<string>>;
    saude(): Promise<{
        connected: boolean;
    }>;
    conversas(f: Parameters<ApiCaixa["conversas"]>[0]): Promise<Pagina<Conversa>>;
    conversa(id: string): Promise<Conversa>;
    mensagens(chatId: string, f: {
        cursor?: string | null;
        after?: string;
        limit?: number;
    }): Promise<Pagina<Mensagem>>;
    mensagem(id: string): Promise<Mensagem>;
    pesquisar(f: {
        q: string;
        chatId?: string;
        type?: string;
        starred?: boolean;
        limit?: number;
    }): Promise<Pagina<Mensagem>>;
    private semPesquisaCompleta;
    /** O servidor guarda as conversas favoritas (`chats.favorite`); sem isso ficam no browser. */
    favoritasNoServidor: boolean;
    sondagem(id: string): Promise<{
        name: string;
        multiple: boolean;
        total: number | undefined;
        options: {
            name: string;
            votes: number;
            voters: string[];
            mine: boolean;
        }[];
    }>;
    reacoes(id: string): Promise<{
        emoji: string;
        by: string;
        byName: string | undefined;
        fromMe: boolean;
    }[]>;
    subscreverPresenca(chatId: string): Promise<void>;
    notaNegocio(chatId: string): Promise<string>;
    guardarNotaNegocio(chatId: string, text: string): Promise<void>;
    denunciar(chatId: string, bloquear: boolean): Promise<void>;
    recibos(id: string): Promise<{
        state: string;
        history: {
            status: string;
            observedAt: string;
        }[];
    }>;
    contactos(q: string): Promise<Contacto[]>;
    resolverNumero(numero: string): Promise<{
        exists: boolean;
        chatId: string;
        name: string | null;
    }>;
    agentes(): Promise<Agente[]>;
    etiquetas(): Promise<Etiqueta[]>;
    notas(chatId: string): Promise<NotaInterna[]>;
    respostasRapidas(): Promise<RespostaRapida[]>;
    previsualizarResposta(id: string, variaveis: Record<string, string>): Promise<string>;
    /** URL para mostrar a media: o assinado da API ou um blob descarregado com o token de sessão. */
    urlMedia(m: Mensagem): Promise<string | null>;
    enviar(m: EnvioNovo, chave: string): Promise<{
        id: string;
        state: string;
    }>;
    carregarMedia(f: Blob, nome: string): Promise<{
        id: string;
    }>;
    marcarLidas(chatId: string, ids: string[]): Promise<void>;
    alterarConversa(id: string, p: Partial<Conversa>): Promise<void>;
    limparConversa(id: string): Promise<void>;
    apagarConversa(id: string): Promise<void>;
    bloquear(chatId: string, sim: boolean): Promise<void>;
    reagir(id: string, emoji: string | null): Promise<void>;
    editar(id: string, text: string): Promise<void>;
    apagar(id: string, para: "me" | "everyone"): Promise<void>;
    reencaminhar(id: string, para: string[]): Promise<void>;
    fixar(id: string, sim: boolean, duracao?: "24h" | "7d" | "30d"): Promise<void>;
    favoritar(id: string, sim: boolean): Promise<void>;
    votar(id: string, opcoes: string[]): Promise<void>;
    ouvida(id: string): Promise<void>;
    presenca(chatId: string, state: "typing" | "recording" | "paused"): Promise<void>;
    etiquetar(chatId: string, etiquetaId: string, sim: boolean): Promise<void>;
    /** Atendimento (frente C): `PATCH /chats/{id}/assignment` com a revisão; 409 se outra pessoa mudou primeiro. */
    atribuir(chatId: string, agenteId: string | null, versao?: string | number | null): Promise<void>;
    /** Estado de atendimento; «Adiar» = `status: "snoozed"` com `snoozeUntil` (a API reabre sozinha nessa hora ou quando chega mensagem). */
    mudarEstado(chatId: string, estado: EstadoConversa, ate?: string | null, versao?: string | number | null): Promise<void>;
    criarNota(chatId: string, text: string, chave: string): Promise<NotaInterna>;
    apagarNota(chatId: string, id: string): Promise<void>;
    agendar(to: string, text: string, quando: string, chave: string): Promise<{
        id: string;
    }>;
    atividade(chatId: string, a: "viewing" | "typing" | "idle"): Promise<void>;
    eventos(aoEvento: (e: Evento) => void, aoEstado: (estado: "ligado" | "a-ligar" | "desligado") => void): () => void;
}
export {};
