import type { Tradutor, Chave } from "./i18n.js";
import type { Conversa, EstadoEnvio, Mensagem } from "./tipos.js";
export declare function corDe(s: string): string;
export declare function iniciais(nome: string | null | undefined): string;
export declare function nomeConversa(c: Conversa): string;
export declare function formatarNumero(n: string): string;
export declare function avatar(nome: string, opcoes?: {
    url?: string | null;
    grupo?: boolean;
    tam?: "" | "am" | "ap" | "ag";
    id?: string;
}): string;
export declare const ROTULO_ESTADO: Record<EstadoEnvio, Chave>;
export declare function vistos(e: EstadoEnvio, t: Tradutor): string;
/** Pré-visualização da última mensagem (lista de conversas) em HTML seguro. */
export declare function previa(m: Partial<Mensagem> & {
    preview?: string;
} | null | undefined, t: Tradutor, grupo: boolean): string;
export interface CtxMsg {
    t: Tradutor;
    grupo: boolean;
    cauda: boolean;
    selecionando: boolean;
    selecionada: boolean;
    urlMedia?: string | null;
    tocar?: {
        id: string;
        prog: number;
        vel: number;
        aTocar: boolean;
    } | null;
    autorCor?: string;
    pode: (f: string) => boolean;
    mencoes?: Record<string, string>;
    ouvida?: boolean;
}
/** Uma mensagem completa (bolha, menu, reações). */
export declare function htmlMensagem(m: Mensagem, c: CtxMsg): string;
