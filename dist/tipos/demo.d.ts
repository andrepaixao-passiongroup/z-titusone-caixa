/**
 * Modo de demonstração: dados FICTÍCIOS, sem rede. Implementa a mesma interface que o cliente real,
 * por isso a interface corre pelos mesmos caminhos (envio otimista, vistos, eventos, «a escrever…»).
 * Todos os nomes, números e empresas são inventados.
 */
import type { Agente, ApiCaixa, Contacto, Conversa, EnvioNovo, EstadoConversa, Etiqueta, Evento, Mensagem, NotaInterna, Pagina, RespostaRapida } from "./tipos.js";
export declare class ApiDemo implements ApiCaixa {
    readonly demo = true;
    private mundo;
    private ouvintes;
    private seq;
    private audio;
    private temporizadores;
    agente(): Agente;
    iniciar(): Promise<void>;
    terminar(): Promise<void>;
    capacidades(): Promise<Set<string>>;
    saude(): Promise<{
        connected: boolean;
    }>;
    private depois;
    private emitir;
    private copia;
    private chat;
    private achar;
    private tocarConversa;
    conversas(f: Parameters<ApiCaixa["conversas"]>[0]): Promise<Pagina<Conversa>>;
    conversa(id: string): Promise<Conversa>;
    mensagens(chatId: string): Promise<Pagina<Mensagem>>;
    mensagem(id: string): Promise<Mensagem>;
    pesquisar(f: {
        q: string;
        chatId?: string;
        type?: string;
        starred?: boolean;
    }): Promise<Pagina<Mensagem>>;
    recibos(id: string): Promise<{
        state: import("./tipos.js").EstadoEnvio;
        history: {
            status: string;
            observedAt: string;
        }[];
    }>;
    enviar(e: EnvioNovo, chave: string): Promise<{
        id: string;
        state: string;
    }>;
    private medias;
    carregarMedia(f: Blob, nome: string): Promise<{
        id: string;
    }>;
    urlMedia(m: Mensagem): Promise<string | null>;
    marcarLidas(chatId: string): Promise<void>;
    alterarConversa(id: string, p: Partial<Conversa>): Promise<void>;
    limparConversa(id: string): Promise<void>;
    apagarConversa(id: string): Promise<void>;
    bloquear(chatId: string, sim: boolean): Promise<void>;
    reagir(id: string, emoji: string | null): Promise<void>;
    editar(id: string, text: string): Promise<void>;
    apagar(id: string, para: "me" | "everyone"): Promise<void>;
    reencaminhar(id: string, para: string[]): Promise<void>;
    fixar(id: string, sim: boolean): Promise<void>;
    favoritar(id: string, sim: boolean): Promise<void>;
    votar(id: string, opcoes: string[]): Promise<void>;
    ouvida(): Promise<void>;
    presenca(): Promise<void>;
    contactos(q: string): Promise<Contacto[]>;
    resolverNumero(n: string): Promise<{
        exists: boolean;
        chatId?: undefined;
        name?: undefined;
    } | {
        exists: boolean;
        chatId: string;
        name: null;
    }>;
    agentes(): Promise<Agente[]>;
    etiquetas(): Promise<Etiqueta[]>;
    etiquetar(chatId: string, etiquetaId: string, sim: boolean): Promise<void>;
    atribuir(chatId: string, agenteId: string | null): Promise<void>;
    mudarEstado(chatId: string, estado: EstadoConversa, ate?: string | null): Promise<void>;
    notas(chatId: string): Promise<NotaInterna[]>;
    criarNota(chatId: string, text: string): Promise<NotaInterna>;
    apagarNota(chatId: string, id: string): Promise<void>;
    respostasRapidas(): Promise<RespostaRapida[]>;
    previsualizarResposta(id: string, v: Record<string, string>): Promise<string>;
    agendar(to: string, text: string, quando: string, chave: string): Promise<{
        id: string;
    }>;
    atividade(): Promise<void>;
    private notasNegocio;
    notaNegocio(chatId: string): Promise<string>;
    guardarNotaNegocio(chatId: string, text: string): Promise<void>;
    denunciar(chatId: string, bloquear: boolean): Promise<void>;
    eventos(aoEvento: (e: Evento) => void, aoEstado: (estado: "ligado" | "a-ligar" | "desligado") => void): () => void;
}
