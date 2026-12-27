export interface Emoji {
    e: string;
    k: string;
}
export declare const LISTA_CATEGORIAS: {
    id: string;
    icone: string;
    emojis: {
        e: string;
        k: string;
    }[];
}[];
export declare function pesquisarEmojis(termo: string, max?: number): Emoji[];
export declare const REACOES_RAPIDAS: string[];
