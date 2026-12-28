/**
 * Modelo interno da caixa. A API v2 do Z·TitusOne é normalizada para estes tipos em `api.ts`,
 * para a interface não depender da forma exata do DTO (que pode crescer sem partir a caixa).
 */
export type EstadoEnvio = "pendente" | "enviada" | "entregue" | "lida" | "ouvida" | "falhou" | "recebida" | "agendada";
export type TipoMensagem = "text" | "image" | "video" | "gif" | "audio" | "voice" | "document" | "sticker" | "location" | "contact" | "poll" | "interactive" | "button_reply" | "event" | "system" | "note" | "view_once" | "call" | "unknown";
export type EstadoConversa = "open" | "pending" | "resolved" | "snoozed";
export type Papel = "viewer" | "agent" | "supervisor" | "admin";
export interface Agente {
    id: string;
    name: string;
    role?: Papel;
    online?: boolean;
}
export interface Etiqueta {
    id: string;
    name: string;
    color: string;
}
export interface Media {
    mime?: string;
    name?: string;
    bytes?: number;
    seconds?: number;
    width?: number;
    height?: number;
    /** Miniatura (data: URL). */
    thumbnail?: string;
    /** URL assinado de curta duração, se a API o der. Sem ele, a caixa descarrega com o token de sessão. */
    url?: string;
    pages?: number;
    waveform?: number[];
}
export interface Reacao {
    emoji: string;
    by: string;
    byName?: string;
    fromMe: boolean;
}
export interface Citacao {
    id: string;
    preview?: string;
    author?: string;
    type?: TipoMensagem;
    fromMe?: boolean;
}
export interface Botao {
    id?: string;
    text: string;
    type?: "reply" | "url" | "call" | "copy";
    url?: string;
}
export interface Interativo {
    header?: string;
    body?: string;
    footer?: string;
    buttons?: Botao[];
    list?: {
        button: string;
        sections: {
            title?: string;
            rows: {
                id?: string;
                title: string;
                description?: string;
            }[];
        }[];
    };
    cards?: {
        header?: string;
        image?: string;
        body?: string;
        buttons?: Botao[];
    }[];
}
export interface Sondagem {
    name: string;
    options: {
        name: string;
        votes: number;
        voters?: string[];
        mine?: boolean;
    }[];
    multiple?: boolean;
    total?: number;
    /** Veio no DTO da mensagem só com a pergunta e as opções: os votos ainda têm de ser pedidos (GET …/poll). */
    parcial?: boolean;
}
export interface Localizacao {
    latitude: number;
    longitude: number;
    name?: string;
    address?: string;
}
export interface CartaoContacto {
    name: string;
    phone?: string;
    org?: string;
}
export interface Mensagem {
    id: string;
    /** Identificador local enquanto a mensagem ainda não tem id do WhatsApp (envio otimista). */
    clientId?: string;
    chatId: string;
    fromMe: boolean;
    author?: {
        id: string;
        name?: string;
    } | null;
    type: TipoMensagem;
    text?: string | null;
    media?: Media | null;
    quoted?: Citacao | null;
    reactions: Reacao[];
    status: EstadoEnvio;
    edited?: boolean;
    deleted?: boolean;
    starred?: boolean;
    pinned?: boolean;
    viewOnce?: boolean;
    interactive?: Interativo | null;
    poll?: Sondagem | null;
    location?: Localizacao | null;
    contacts?: CartaoContacto[] | null;
    /** Pessoas mencionadas: `tag` é o que vem no texto depois do «@» (número ou LID). */
    mentions?: {
        id: string;
        name?: string;
        tag?: string;
    }[];
    /** Agente da caixa que enviou (só a equipa vê). */
    agent?: {
        id: string;
        name?: string;
    } | null;
    /** Nota interna da caixa partilhada (nunca vai ao cliente). */
    internal?: boolean;
    /** ISO 8601 (hora do WhatsApp). */
    timestamp: string;
    /** Sequência do evento que a trouxe (desempate na ordenação). */
    seq?: number;
    scheduledFor?: string | null;
    erro?: string | null;
    /** Ficheiro local (envio em curso), para poder repetir. */
    _ficheiro?: Blob | null;
}
export interface Conversa {
    id: string;
    name: string | null;
    phone?: string | null;
    kind: "direct" | "group" | "channel" | "broadcast";
    pictureUrl?: string | null;
    lastMessage?: Partial<Mensagem> & {
        preview?: string;
    } | null;
    lastMessageAt?: string | null;
    unread: number;
    markedUnread?: boolean;
    pinned?: boolean;
    archived?: boolean;
    mutedUntil?: number | null;
    starred?: boolean;
    labels?: string[];
    assignee?: Agente | null;
    status?: EstadoConversa;
    snoozedUntil?: string | null;
    isBusiness?: boolean;
    participantsCount?: number;
    participants?: {
        id: string;
        name?: string;
        admin?: boolean;
        lid?: string;
    }[];
    optedOut?: boolean;
    blocked?: boolean;
    about?: string | null;
    businessNote?: string | null;
    version?: string | number | null;
    ephemeral?: number | null;
}
export interface Contacto {
    id: string;
    name?: string | null;
    phone?: string | null;
    pictureUrl?: string | null;
    about?: string | null;
    isBusiness?: boolean;
}
export interface NotaInterna {
    id: string;
    chatId: string;
    text: string;
    author: {
        id: string;
        name: string;
    };
    createdAt: string;
}
export interface RespostaRapida {
    id: string;
    shortcut: string;
    title?: string;
    body: string;
}
export interface Presenca {
    state: "typing" | "recording" | "paused" | "online" | "offline";
    lastSeen?: string | null;
    by?: string;
}
export interface Pagina<T> {
    items: T[];
    nextCursor?: string | null;
}
export interface Sessao {
    token: string;
    expiresAt?: string;
    sessionId?: string;
    instanceId?: string;
    apiUrl?: string;
    agent?: Agente;
    scopes?: string[];
}
export interface Evento {
    id?: string;
    sequence: number;
    type: string;
    data: Record<string, unknown>;
    occurredAt?: string;
}
/** Erro da API (application/problem+json) normalizado. */
export declare class ErroApi extends Error {
    status: number;
    code: string;
    retryAfter?: (Date | null) | undefined;
    detalhe?: unknown | undefined;
    constructor(status: number, code: string, message: string, retryAfter?: (Date | null) | undefined, detalhe?: unknown | undefined);
}
export interface EnvioNovo {
    to: string;
    type: TipoMensagem;
    text?: string;
    caption?: string;
    mediaId?: string;
    fileName?: string;
    replyTo?: string;
    mentions?: string[];
    location?: Localizacao;
    contacts?: CartaoContacto[];
    poll?: {
        name: string;
        options: string[];
        multiple?: boolean;
    };
}
/** O que a caixa usa da API. O cliente real (`ApiZt`) e a demonstração (`ApiDemo`) implementam a mesma interface. */
export interface ApiCaixa {
    readonly demo: boolean;
    agente(): Agente | null;
    iniciar(): Promise<void>;
    terminar(): Promise<void>;
    capacidades(): Promise<Set<string>>;
    saude(): Promise<{
        connected: boolean;
    }>;
    conversas(f: {
        cursor?: string | null;
        q?: string;
        archived?: boolean;
        kind?: string;
        unread?: boolean;
        assignee?: string;
        status?: string;
        label?: string;
        starred?: boolean;
        limit?: number;
    }): Promise<Pagina<Conversa>>;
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
    enviar(m: EnvioNovo, chave: string): Promise<{
        id: string;
        state: string;
    }>;
    carregarMedia(f: Blob, nome: string): Promise<{
        id: string;
    }>;
    urlMedia(m: Mensagem): Promise<string | null>;
    marcarLidas(chatId: string, ids: string[]): Promise<void>;
    alterarConversa(id: string, p: Partial<Pick<Conversa, "archived" | "pinned" | "mutedUntil" | "markedUnread" | "starred">>): Promise<void>;
    limparConversa(id: string): Promise<void>;
    apagarConversa(id: string): Promise<void>;
    bloquear(chatId: string, sim: boolean): Promise<void>;
    reagir(id: string, emoji: string | null): Promise<void>;
    editar(id: string, text: string): Promise<void>;
    apagar(id: string, para: "me" | "everyone"): Promise<void>;
    reencaminhar(id: string, para: string[]): Promise<void>;
    fixar(id: string, sim: boolean, duracao?: "24h" | "7d" | "30d"): Promise<void>;
    favoritar(id: string, sim: boolean): Promise<void>;
    recibos(id: string): Promise<{
        state: string;
        history: {
            status: string;
            observedAt: string;
        }[];
    }>;
    votar(id: string, opcoes: string[]): Promise<void>;
    ouvida(id: string): Promise<void>;
    presenca(chatId: string, state: "typing" | "recording" | "paused"): Promise<void>;
    contactos(q: string): Promise<Contacto[]>;
    resolverNumero(numero: string): Promise<{
        exists: boolean;
        chatId?: string;
        name?: string | null;
    }>;
    agentes(): Promise<Agente[]>;
    etiquetas(): Promise<Etiqueta[]>;
    etiquetar(chatId: string, etiquetaId: string, sim: boolean): Promise<void>;
    atribuir(chatId: string, agenteId: string | null, versao?: string | number | null): Promise<void>;
    mudarEstado(chatId: string, estado: EstadoConversa, ate?: string | null, versao?: string | number | null): Promise<void>;
    notas(chatId: string): Promise<NotaInterna[]>;
    criarNota(chatId: string, text: string, chave: string): Promise<NotaInterna>;
    apagarNota(chatId: string, id: string): Promise<void>;
    respostasRapidas(): Promise<RespostaRapida[]>;
    previsualizarResposta(id: string, variaveis: Record<string, string>): Promise<string>;
    agendar(to: string, text: string, quando: string, chave: string): Promise<{
        id: string;
    }>;
    atividade(chatId: string, a: "viewing" | "typing" | "idle"): Promise<void>;
    sondagem?(id: string): Promise<NonNullable<Mensagem["poll"]>>;
    reacoes?(id: string): Promise<Mensagem["reactions"]>;
    subscreverPresenca?(chatId: string): Promise<void>;
    notaNegocio?(chatId: string): Promise<string>;
    guardarNotaNegocio?(chatId: string, text: string): Promise<void>;
    denunciar?(chatId: string, bloquear: boolean): Promise<void>;
    revogar?(): Promise<void>;
    /** Abre o tempo real. Devolve a função para fechar. */
    eventos(aoEvento: (e: Evento) => void, aoEstado: (estado: "ligado" | "a-ligar" | "desligado") => void): () => void;
}
