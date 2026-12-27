/**
 * Formatador do texto das mensagens, com as regras do WhatsApp.
 * Nunca aceita HTML vindo da mensagem: escapa tudo e só cria as marcas que conhece
 * (negrito, itálico, riscado, mono, bloco de código, listas, citação, ligações e menções).
 * Ligações só com https:, http:, mailto: e tel:, sempre com rel="noopener noreferrer".
 */
export declare function escapar(t: string): string;
export declare function escaparAtr(t: string): string;
/** Formatação dentro de uma linha: mono e ligações ficam protegidos; o resto leva ênfases. */
export declare function formatarLinha(t: string, opcoes?: {
    mencoes?: Record<string, string>;
}): string;
/** Texto completo (várias linhas) → HTML seguro. */
export declare function formatar(texto: string | null | undefined, opcoes?: {
    mencoes?: Record<string, string>;
}): string;
/** Pré-visualização numa linha (lista de conversas, citações): sem marcas, sem quebras. */
export declare function textoSimples(t: string | null | undefined, max?: number): string;
/** Só emojis (1 a 3) → a bolha mostra-os em grande, como no WhatsApp. */
export declare function soEmojis(t: string | null | undefined): number;
