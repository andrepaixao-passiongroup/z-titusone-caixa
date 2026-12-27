/**
 * Caixa Z·TitusOne — ponto de entrada.
 * - Regista o elemento <zt-caixa>.
 * - Incorporação com uma linha: `<script src="https://z.titusone.pt/caixa.js" data-sessao-url="/a-minha-rota"></script>`
 *   cria a caixa logo a seguir ao script (ou dentro de `data-alvo`).
 * - Modo iframe: a página `https://z.titusone.pt/caixa/embed#…` (com `<html data-zt-embed>`) fala com a página-mãe por postMessage.
 * Licença MIT. Precisa de um número Z·TitusOne: https://z.titusone.pt/comecar
 */
import { ZtCaixa, VERSAO } from "./elemento.js";
export { ZtCaixa, VERSAO };
export { ApiZt, normalizarMensagem, normalizarConversa, normalizarSessao } from "./api.js";
export { formatar, textoSimples } from "./formatar.js";
export { Tradutor, escolherIdioma, IDIOMAS } from "./i18n.js";
export type * from "./tipos.js";
