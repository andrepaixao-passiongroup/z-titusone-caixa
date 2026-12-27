/**
 * Formatador do texto das mensagens, com as regras do WhatsApp.
 * Nunca aceita HTML vindo da mensagem: escapa tudo e só cria as marcas que conhece
 * (negrito, itálico, riscado, mono, bloco de código, listas, citação, ligações e menções).
 * Ligações só com https:, http:, mailto: e tel:, sempre com rel="noopener noreferrer".
 */

export function escapar(t: string): string {
  return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
export function escaparAtr(t: string): string {
  return escapar(t).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

const ESQ = `(^|[\\s.,;:!?()\\[\\]{}"'«»>\\-/])`; // antes da marca de abertura
const DIR = `(?=$|[\\s.,;:!?()\\[\\]{}"'«»<\\-/])`; // depois da marca de fecho

function enfase(t: string, marca: string, tag: string): string {
  const m = marca.replace(/[*~]/g, "\\$&");
  const re = new RegExp(`${ESQ}${m}(?=[^\\s${m}])([^${m}\\n]*?[^\\s${m}])${m}${DIR}`, "g");
  // Repetir até estabilizar (marcas encostadas: *a* *b*).
  let antes = "";
  while (antes !== t) { antes = t; t = t.replace(re, (_x, a: string, d: string) => `${a}<${tag}>${d}</${tag}>`); }
  return t;
}

const RE_LIGACAO = /\b((?:https?:\/\/|www\.)[^\s<>"']+|mailto:[^\s<>"']+|tel:\+?[\d\s\-().]{3,20}\d)/gi;

function urlSegura(u: string): string | null {
  const href = /^www\./i.test(u) ? `https://${u}` : u;
  try {
    const p = new URL(href);
    return ["https:", "http:", "mailto:", "tel:"].includes(p.protocol) ? p.href : null;
  } catch { return null; }
}

/** Pontuação final que não faz parte da ligação («veja https://x.pt.» → sem o ponto). */
function cortarPontuacao(u: string): [string, string] {
  const m = u.match(/[.,;:!?)»"']+$/);
  if (!m) return [u, ""];
  // Mantém o «)» se a ligação tiver o «(» correspondente.
  let fim = m[0];
  if (fim.startsWith(")") && u.includes("(")) fim = fim.slice(1);
  return [u.slice(0, u.length - fim.length), fim];
}

/** Formatação dentro de uma linha: mono e ligações ficam protegidos; o resto leva ênfases. */
export function formatarLinha(t: string, opcoes: { mencoes?: Record<string, string> } = {}): string {
  const pecas: string[] = [];
  const guardar = (html: string) => { pecas.push(html); return `\u0000${pecas.length - 1}\u0000`; };
  let r = t.replace(/\u0000/g, "");
  // `mono` (uma linha)
  r = r.replace(/`([^`\n]+)`/g, (_x, c: string) => guardar(`<code>${escapar(c)}</code>`));
  // ligações
  r = r.replace(RE_LIGACAO, (u: string) => {
    const [limpo, resto] = cortarPontuacao(u);
    const href = urlSegura(limpo);
    if (!href) return u;
    return guardar(`<a href="${escaparAtr(href)}" target="_blank" rel="noopener noreferrer">${escapar(limpo)}</a>`) + resto;
  });
  // menções @351912345678
  if (opcoes.mencoes) {
    r = r.replace(/@(\d{6,15})\b/g, (x, n: string) => {
      const nome = opcoes.mencoes![n];
      return nome ? guardar(`<span class="mencao">@${escapar(nome)}</span>`) : x;
    });
  }
  r = escapar(r);
  r = enfase(r, "*", "strong");
  r = enfase(r, "_", "em");
  r = enfase(r, "~", "s");
  return r.replace(/\u0000(\d+)\u0000/g, (_x, i: string) => pecas[Number(i)] ?? "");
}

/** Texto completo (várias linhas) → HTML seguro. */
export function formatar(texto: string | null | undefined, opcoes: { mencoes?: Record<string, string> } = {}): string {
  if (!texto) return "";
  const t = String(texto).replace(/\r\n?/g, "\n");
  const saida: string[] = [];
  // Blocos ```código``` primeiro (sem formatação lá dentro).
  const partes = t.split(/```/);
  for (let i = 0; i < partes.length; i++) {
    const p = partes[i];
    if (i % 2 === 1 && i < partes.length - 1) { saida.push(`<pre><code>${escapar(p.replace(/^\n|\n$/g, ""))}</code></pre>`); continue; }
    // um ``` sem par fica como texto
    const bloco = i % 2 === 1 ? "```" + p : p;
    saida.push(blocos(bloco, opcoes));
  }
  return saida.join("");
}

function blocos(t: string, opcoes: { mencoes?: Record<string, string> }): string {
  if (!t) return "";
  const linhas = t.split("\n");
  const out: string[] = [];
  let lista: { tipo: "ul" | "ol"; itens: string[] } | null = null;
  let citacao: string[] | null = null;
  let texto: string[] = [];
  const fecharTexto = () => { if (texto.length) { out.push(texto.map((l) => formatarLinha(l, opcoes)).join("<br>")); texto = []; } };
  const fecharLista = () => { if (lista) { out.push(`<${lista.tipo}>${lista.itens.map((x) => `<li>${formatarLinha(x, opcoes)}</li>`).join("")}</${lista.tipo}>`); lista = null; } };
  const fecharCitacao = () => { if (citacao) { out.push(`<blockquote>${citacao.map((x) => formatarLinha(x, opcoes)).join("<br>")}</blockquote>`); citacao = null; } };
  for (const l of linhas) {
    const ul = l.match(/^[-*•] (.*)$/);
    const ol = l.match(/^\d{1,3}[.)] (.*)$/);
    const q = l.match(/^> ?(.*)$/);
    if (ul || ol) {
      fecharTexto(); fecharCitacao();
      const tipo = ul ? "ul" : "ol";
      if (!lista || lista.tipo !== tipo) { fecharLista(); lista = { tipo, itens: [] }; }
      lista.itens.push((ul ?? ol)![1]);
    } else if (q && l.startsWith(">")) {
      fecharTexto(); fecharLista();
      (citacao ??= []).push(q[1]);
    } else {
      fecharLista(); fecharCitacao();
      texto.push(l);
    }
  }
  fecharTexto(); fecharLista(); fecharCitacao();
  // blocos seguidos ficam separados por <br> quando ambos são texto corrido
  return out.join("");
}

/** Pré-visualização numa linha (lista de conversas, citações): sem marcas, sem quebras. */
export function textoSimples(t: string | null | undefined, max = 120): string {
  if (!t) return "";
  const s = String(t).replace(/```/g, "").replace(/[*_~`]([^*_~`\n]+)[*_~`]/g, "$1").replace(/\s+/g, " ").trim();
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}

/** Só emojis (1 a 3) → a bolha mostra-os em grande, como no WhatsApp. */
export function soEmojis(t: string | null | undefined): number {
  if (!t) return 0;
  const s = t.trim();
  if (!s || s.length > 24) return 0;
  const re = /^(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*|[\u{1F1E6}-\u{1F1FF}]{2}|\s)+$/u;
  if (!re.test(s)) return 0;
  const n = [...s.matchAll(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*|[\u{1F1E6}-\u{1F1FF}]{2}/gu)].length;
  return n <= 3 ? n : 0;
}
