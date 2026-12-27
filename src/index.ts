/**
 * Caixa Z·TitusOne — ponto de entrada.
 * - Regista o elemento <zt-caixa>.
 * - Incorporação com uma linha: `<script src="https://z.titusone.pt/caixa.js" data-sessao-url="/a-minha-rota"></script>`
 *   cria a caixa logo a seguir ao script (ou dentro de `data-alvo`).
 * - Modo iframe: a página `https://z.titusone.pt/caixa/embed#…` (com `<html data-zt-embed>`) fala com a página-mãe por postMessage.
 * Licença MIT. Precisa de um número Z·TitusOne: https://z.titusone.pt/comecar
 */
import { ZtCaixa, VERSAO } from "./elemento.js";
import type { Sessao } from "./tipos.js";

export { ZtCaixa, VERSAO };
export { ApiZt, normalizarMensagem, normalizarConversa, normalizarSessao } from "./api.js";
export { formatar, textoSimples } from "./formatar.js";
export { Tradutor, escolherIdioma, IDIOMAS } from "./i18n.js";
export type * from "./tipos.js";

if (typeof window !== "undefined" && typeof customElements !== "undefined" && !customElements.get("zt-caixa")) {
  customElements.define("zt-caixa", ZtCaixa);
}

// ---------------------------------------------------------------- incorporação por <script data-…>

const ATRIBUTOS = ["sessao-url", "instancia", "api-url", "lang", "tema", "cor", "titulo", "logo", "densidade", "modo", "funcoes", "atalhos", "demo", "letra", "historico"];

function montarPorScript(): void {
  if (typeof document === "undefined") return;
  const s = document.currentScript as HTMLScriptElement | null;
  if (!s || !(s.dataset.sessaoUrl || s.hasAttribute("data-demo") || s.dataset.instancia)) return;
  const criar = () => {
    const el = document.createElement("zt-caixa");
    for (const a of ATRIBUTOS) {
      const v = s.getAttribute(`data-${a}`);
      if (v !== null) el.setAttribute(a, v);
    }
    const alvo = s.dataset.alvo ? document.querySelector(s.dataset.alvo) : null;
    if (alvo) alvo.appendChild(el);
    else {
      if (s.getAttribute("data-modo") !== "bolha" && s.getAttribute("data-modo") !== "bubble") el.style.height = s.dataset.altura || "640px";
      s.insertAdjacentElement("afterend", el);
    }
  };
  if (s.dataset.alvo && document.readyState === "loading") document.addEventListener("DOMContentLoaded", criar, { once: true });
  else criar();
}
montarPorScript();

// ---------------------------------------------------------------- modo iframe

/** Tipos de mensagem aceites da página-mãe (e só da origem declarada). */
const TIPOS_ACEITES = new Set(["zt:sessao", "zt:abrir-conversa", "zt:idioma", "zt:tema"]);

function modoIframe(): void {
  if (typeof document === "undefined" || !document.documentElement.hasAttribute("data-zt-embed")) return;
  const p = new URLSearchParams(location.hash.replace(/^#/, ""));
  const origem = p.get("origem") || p.get("origin") || "";
  const mae = window.parent !== window ? window.parent : null;
  const iniciar = () => {
    const el = document.createElement("zt-caixa") as ZtCaixa;
    el.style.height = "100vh";
    const mapa: Record<string, string> = { lang: "lang", idioma: "lang", tema: "tema", theme: "tema", cor: "cor", titulo: "titulo", logo: "logo", instancia: "instancia", instance: "instancia", densidade: "densidade", funcoes: "funcoes", api: "api-url" };
    for (const [k, a] of Object.entries(mapa)) { const v = p.get(k); if (v) el.setAttribute(a, v); }
    if (p.has("demo")) el.setAttribute("demo", "");
    el.setAttribute("historico", "off");
    // A sessão vem da página-mãe (que a pediu ao seu servidor). Só se aceita da origem declarada.
    let esperas: ((s: Sessao) => void)[] = [];
    if (!p.has("demo") && origem && mae) {
      el.obterSessao = () => new Promise<Sessao>((ok) => { esperas.push(ok); mae.postMessage({ type: "zt:pedir-sessao" }, origem); });
    }
    window.addEventListener("message", (ev) => {
      if (!origem || ev.origin !== origem || ev.source !== mae) return;
      const d = ev.data as { type?: string; sessao?: Sessao; chatId?: string; lang?: string; tema?: string };
      if (!d || typeof d.type !== "string" || !TIPOS_ACEITES.has(d.type)) return;
      if (d.type === "zt:sessao" && d.sessao?.token) { const l = esperas; esperas = []; l.forEach((f) => f(d.sessao!)); }
      else if (d.type === "zt:abrir-conversa" && d.chatId) el.abrirConversa(String(d.chatId));
      else if (d.type === "zt:idioma" && d.lang) el.definirIdioma(String(d.lang));
      else if (d.type === "zt:tema" && d.tema) el.definirTema(d.tema as "claro");
    });
    // Para a página-mãe: só identificadores e contagens (nunca o conteúdo das mensagens).
    const avisar = (type: string, detail: Record<string, unknown>) => { if (mae && origem) mae.postMessage({ type, ...detail }, origem); };
    el.addEventListener("zt:pronta", () => avisar("zt:ready", {}));
    el.addEventListener("zt:nao-lidas", (e) => avisar("zt:unread", { total: (e as CustomEvent).detail.total }));
    el.addEventListener("zt:conversa-aberta", (e) => avisar("zt:open-chat", { chatId: (e as CustomEvent).detail.chatId }));
    el.addEventListener("zt:mensagem", (e) => avisar("zt:message", { chatId: (e as CustomEvent).detail.chatId }));
    el.addEventListener("zt:sessao-expirada", () => avisar("zt:session-expired", {}));
    document.body.style.margin = "0";
    document.body.appendChild(el);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar, { once: true }); else iniciar();
}
modoIframe();
