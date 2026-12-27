/** Peças de HTML puras (sem estado): bolhas, pré-visualizações, avatares. Tudo o que vem de fora passa por escapar. */
import { escapar as esc, escaparAtr as ea, formatar, soEmojis, textoSimples } from "./formatar.js";
import { icone } from "./icones.js";
import type { Tradutor, Chave } from "./i18n.js";
import type { Conversa, EstadoEnvio, Mensagem, TipoMensagem } from "./tipos.js";

const CORES = ["#E5484D", "#F76B15", "#D6A400", "#30A46C", "#12A594", "#0090FF", "#3E63DD", "#8E4EC6", "#D6409F", "#7D6E5B", "#5B7083", "#0D9488"];
export function corDe(s: string): string { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return CORES[h % CORES.length]; }
export function iniciais(nome: string | null | undefined): string {
  const n = (nome ?? "").replace(/[^\p{L}\p{N}\s]/gu, " ").trim();
  if (!n) return "";
  const p = n.split(/\s+/);
  return ((p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
}
export function nomeConversa(c: Conversa): string { return c.name || (c.phone ? formatarNumero(c.phone) : c.id); }
export function formatarNumero(n: string): string {
  const d = n.replace(/\D/g, "");
  if (d.startsWith("351") && d.length === 12) return `+351 ${d.slice(3, 6)} ${d.slice(6, 9)} ${d.slice(9)}`;
  if (d.startsWith("55") && d.length >= 12) return `+55 ${d.slice(2, 4)} ${d.slice(4, d.length - 4)}-${d.slice(-4)}`;
  return d ? `+${d}` : n;
}

export function avatar(nome: string, opcoes: { url?: string | null; grupo?: boolean; tam?: "" | "am" | "ap" | "ag"; id?: string } = {}): string {
  const cor = corDe(opcoes.id ?? nome);
  const conteudo = opcoes.url ? `<img src="${ea(opcoes.url)}" alt="" loading="lazy">` : opcoes.grupo ? icone("grupo") : (iniciais(nome) || icone("contacto"));
  return `<span class="av ${opcoes.tam ?? ""}" style="background:${opcoes.url ? "transparent" : cor}" aria-hidden="true">${conteudo}</span>`;
}

export const ROTULO_ESTADO: Record<EstadoEnvio, Chave> = { pendente: "pendente", enviada: "enviada", entregue: "entregue", lida: "lida", ouvida: "ouvida", falhou: "naoSaiu", recebida: "entregue", agendada: "agendada" };
export function vistos(e: EstadoEnvio, t: Tradutor): string {
  const ic = e === "pendente" || e === "agendada" ? "relogio" : e === "enviada" ? "check" : e === "falhou" ? "alerta" : "check2";
  const rot = t.t(ROTULO_ESTADO[e]);
  return `<span class="vistos" data-e="${e}" role="img" aria-label="${ea(rot)}" title="${ea(rot)}">${icone(ic)}</span>`;
}

const ICONE_TIPO: Partial<Record<TipoMensagem, [string, Chave]>> = {
  image: ["imagem", "foto"], video: ["video", "video"], gif: ["video", "gif"], audio: ["micro", "audio"], voice: ["micro", "notaVoz"],
  document: ["documento", "documento"], sticker: ["sorriso", "autocolante"], location: ["local", "localizacao"], contact: ["contacto", "contacto"],
  poll: ["sondagem", "sondagem"], event: ["agendar", "evento"], call: ["chamadas", "chamada"], view_once: ["ver1", "verUmaVez"],
};

/** Pré-visualização da última mensagem (lista de conversas) em HTML seguro. */
export function previa(m: Partial<Mensagem> & { preview?: string } | null | undefined, t: Tradutor, grupo: boolean): string {
  if (!m) return "";
  if (m.deleted) return `${icone("bloquear", "p")}<i>${esc(m.fromMe ? t.t("apagouMensagem") : t.t("mensagemApagada"))}</i>`;
  let s = "";
  if (m.fromMe && m.type !== "system" && m.type !== "note") s += vistos(m.status ?? "enviada", t);
  else if (grupo && m.author?.name && m.type !== "system") s += `${esc(m.author.name.split(" ")[0])}: `;
  const it = m.type ? ICONE_TIPO[m.type] : undefined;
  const txt = textoSimples(m.text ?? m.preview ?? "", 90);
  if (it) {
    s += icone(it[0], "p");
    if (m.type === "voice" || m.type === "audio") s += esc(m.media?.seconds ? t.duracao(m.media.seconds) : t.t(it[1]));
    else if (m.type === "document") s += esc(m.media?.name ?? txt ?? t.t(it[1]));
    else if (m.type === "poll") s += esc(m.poll?.name ?? t.t(it[1]));
    else if (m.type === "contact") s += esc(m.contacts?.[0]?.name ?? t.t(it[1]));
    else s += esc(txt || t.t(it[1]));
  } else if (m.type === "note") s += `${icone("cadeado", "p")}${esc(txt)}`;
  else if (m.type === "interactive") s += esc(textoSimples(m.interactive?.body ?? m.interactive?.cards?.[0]?.header ?? txt, 90) || "…");
  else s += esc(txt);
  return s;
}

export interface CtxMsg {
  t: Tradutor;
  grupo: boolean;
  cauda: boolean;
  selecionando: boolean;
  selecionada: boolean;
  urlMedia?: string | null;
  tocar?: { id: string; prog: number; vel: number; aTocar: boolean } | null;
  autorCor?: string;
  pode: (f: string) => boolean;
  mencoes?: Record<string, string>;
  ouvida?: boolean;
}

const nomeExt = (n?: string) => (n?.split(".").pop() ?? "").slice(0, 4).toUpperCase() || "DOC";

function htmlMedia(m: Mensagem, c: CtxMsg): string {
  const t = c.t;
  const legenda = m.text ? `<div class="texto legenda">${formatar(m.text, { mencoes: c.mencoes })}</div>` : "";
  switch (m.type) {
    case "image": case "gif": case "sticker": {
      const src = c.urlMedia ?? m.media?.url ?? m.media?.thumbnail ?? "";
      const alt = m.text ? textoSimples(m.text, 120) : t.t("fotoDe", { nome: m.author?.name ?? "" });
      const img = src ? `<img src="${ea(src)}" alt="${ea(alt)}" loading="lazy" data-media="${ea(m.id)}">` : `<span class="ph" data-media="${ea(m.id)}" role="img" aria-label="${ea(alt)}"></span>`;
      return `<button class="media-img" data-a="ver-media" data-id="${ea(m.id)}" aria-label="${ea(alt)}">${img}${m.type === "gif" ? `<span class="dur">GIF</span>` : ""}</button>${legenda}`;
    }
    case "video": {
      const src = m.media?.thumbnail ?? "";
      return `<button class="media-img" data-a="ver-media" data-id="${ea(m.id)}" aria-label="${ea(t.t("video"))}">${src ? `<img src="${ea(src)}" alt="">` : `<span class="ph"></span>`}<span class="play"><span>${icone("play")}</span></span>${m.media?.seconds ? `<span class="dur">${t.duracao(m.media.seconds)}</span>` : ""}</button>${legenda}`;
    }
    case "voice": case "audio": {
      const seg = m.media?.seconds ?? 0;
      const ondas = (m.media?.waveform?.length ? m.media.waveform : Array.from({ length: 40 }, (_, i) => 25 + ((i * 37) % 60))).slice(0, 48);
      const tc = c.tocar?.id === m.id ? c.tocar : null;
      const prog = tc ? tc.prog : 0;
      const n = Math.round(ondas.length * prog);
      const av = !m.fromMe && m.type === "voice" ? `<span class="mic ${c.ouvida ? "ouvida" : ""}">${avatar(m.author?.name ?? "", { tam: "am", id: m.author?.id ?? m.chatId })}${icone("micro")}</span>` : "";
      return `<div class="voz" data-voz="${ea(m.id)}">${m.fromMe ? "" : av}<button class="tocar" data-a="tocar" data-id="${ea(m.id)}" aria-label="${ea(tc?.aTocar ? t.t("pausar") : t.t("notaVoz"))}">${icone(tc?.aTocar ? "pausa" : "play")}</button>
        <div class="onda" data-a="saltar-audio" data-id="${ea(m.id)}" role="slider" tabindex="0" aria-label="${ea(t.t("duracao", { d: t.duracao(seg) }))}" aria-valuemin="0" aria-valuemax="${Math.round(seg)}" aria-valuenow="${Math.round(seg * prog)}">${ondas.map((h, i) => `<i style="height:${Math.max(10, Math.min(100, h))}%" class="${i < n ? "ja" : ""}"></i>`).join("")}</div>
        ${tc?.aTocar ? `<button class="vel" data-a="velocidade" aria-label="${ea(t.t("velocidade"))}">${String(tc.vel).replace(".", t.idioma.startsWith("en") ? "." : ",")}×</button>` : ""}${m.fromMe ? av : ""}</div>
        <div class="info"><span data-tempo="${ea(m.id)}">${t.duracao(tc ? seg * prog : seg)}</span></div>${legenda}`;
    }
    case "document": {
      const sub = [m.media?.pages ? t.t("paginas", { n: m.media.pages }) : "", nomeExt(m.media?.name), t.bytes(m.media?.bytes)].filter(Boolean).join(" · ");
      return `<button class="doc" data-a="descarregar" data-id="${ea(m.id)}"><span class="ext">${esc(nomeExt(m.media?.name))}</span><span class="tx"><span class="nm">${esc(m.media?.name ?? t.t("documento"))}</span><span class="sub">${esc(sub)}</span></span>${icone("descarregar")}</button>${legenda}`;
    }
    default: return legenda;
  }
}

function htmlCorpo(m: Mensagem, c: CtxMsg): string {
  const t = c.t;
  if (m.deleted) return `<div class="apagada">${icone("bloquear", "p")}${esc(m.fromMe ? t.t("apagouMensagem") : t.t("mensagemApagada"))}</div>`;
  if (m.viewOnce || m.type === "view_once") return `<div class="ver1">${icone("ver1")}${esc(t.t(m.media?.mime?.startsWith("video") ? "video" : "foto"))} · ${esc(t.t("verUmaVez"))} — ${esc(t.t("abraNoTelemovel"))}</div>`;
  switch (m.type) {
    case "text": case "note": {
      const n = soEmojis(m.text);
      return `<div class="texto${n ? ` grande${n}` : ""}">${formatar(m.text, { mencoes: c.mencoes })}</div>`;
    }
    case "image": case "video": case "gif": case "sticker": case "voice": case "audio": case "document": return htmlMedia(m, c);
    case "location": {
      const l = m.location; if (!l) return "";
      const url = `https://www.openstreetmap.org/?mlat=${l.latitude}&mlon=${l.longitude}#map=16/${l.latitude}/${l.longitude}`;
      return `<a class="mapa" href="${ea(url)}" target="_blank" rel="noopener noreferrer" aria-label="${ea(t.t("abrirMapa"))}"><span class="pino">${icone("local")}</span></a>
        <div class="local-tx">${esc(l.name ?? t.t("localizacao"))}<small>${esc(l.address ?? `${l.latitude.toFixed(5)}, ${l.longitude.toFixed(5)}`)}</small></div>`;
    }
    case "contact": {
      const k = m.contacts?.[0]; if (!k) return "";
      const mais = (m.contacts?.length ?? 1) > 1 ? ` +${(m.contacts!.length - 1)}` : "";
      return `<div class="cartao"><div class="topo">${avatar(k.name, { tam: "am", id: k.phone ?? k.name })}<div><b>${esc(k.name)}${mais}</b><div class="sub" style="font-size:.85em;opacity:.75">${esc(k.phone ?? "")}</div></div></div>
        ${k.phone && c.pode("enviar") ? `<div class="acoes"><button data-a="abrir-numero" data-num="${ea(k.phone)}">${esc(t.t("mensagem"))}</button></div>` : ""}</div>`;
    }
    case "poll": {
      const p = m.poll; if (!p) return "";
      const total = p.total ?? p.options.reduce((s, o) => s + (o.votes || 0), 0);
      const max = Math.max(1, ...p.options.map((o) => o.votes || 0));
      const podeVotar = c.pode("polls") && c.pode("enviar");
      const temVotantes = p.options.some((o) => o.voters?.length);
      return `<div class="sond"><h4>${esc(p.name)}</h4><div class="dica">${esc(p.multiple ? t.t("variasRespostas") : t.t("sondagem"))}</div>
        ${p.options.map((o) => `<${podeVotar ? "button" : "div"} class="op ${p.multiple ? "mul" : ""} ${o.mine ? "minha" : ""}" ${podeVotar ? `data-a="votar" data-id="${ea(m.id)}" data-op="${ea(o.name)}" aria-pressed="${o.mine ? "true" : "false"}"` : ""}>
          <span class="l"><span class="r">${o.mine ? icone("check", "p") : ""}</span>${esc(o.name)}<span class="n">${o.votes || 0}</span></span>
          <span class="barra"><i style="width:${Math.round(((o.votes || 0) / max) * 100)}%"></i></span></${podeVotar ? "button" : "div"}>`).join("")}
        ${temVotantes ? `<button class="ver" data-a="ver-votos" data-id="${ea(m.id)}">${esc(t.t("verVotos"))}</button>` : `<div class="dica" style="margin-top:6px">${esc(t.t("votos", { n: total }))}</div>`}</div>`;
    }
    case "interactive": {
      const i = m.interactive; if (!i) return "";
      if (i.cards?.length) return `<div class="carrossel" role="list">${i.cards.map((k) => `<div class="cart" role="listitem">${k.image ? `<img src="${ea(k.image)}" alt="">` : ""}<div class="c">${k.header ? `<b>${esc(k.header)}</b>` : ""}${k.body ? `<div class="texto">${formatar(k.body)}</div>` : ""}</div>${(k.buttons ?? []).map((b) => `<span class="b">${esc(b.text)}</span>`).join("")}</div>`).join("")}</div>`;
      let s = `<div class="inter">${i.header ? `<b>${esc(i.header)}</b>` : ""}${i.body ? `<div class="texto corpo-i">${formatar(i.body)}</div>` : ""}${i.footer ? `<div class="rod">${esc(i.footer)}</div>` : ""}`;
      if (i.buttons?.length) s += `<div class="bts-i">${i.buttons.map((b) => b.url ? `<a href="${ea(b.url)}" target="_blank" rel="noopener noreferrer" class="lnk" style="display:flex;justify-content:center;padding:9px">${icone("ligacao", "p")}${esc(b.text)}</a>` : `<span>${b.type === "call" ? icone("chamadas", "p") : icone("responder", "p")}${esc(b.text)}</span>`).join("")}</div>`;
      if (i.list) s += `<div class="bts-i"><button data-a="ver-lista" data-id="${ea(m.id)}">${icone("lista", "p")}${esc(i.list.button || t.t("verOpcoes"))}</button></div>`;
      return s + `</div>`;
    }
    case "button_reply": return `<div class="resp-botao">${icone("responder", "p")}${esc(t.t("respondeu"))}</div><div class="texto">${formatar(m.text)}</div>`;
    case "event": return `<div class="texto">${icone("agendar", "p")} <b>${esc(m.text ?? t.t("evento"))}</b></div>`;
    default: return `<div class="ver1">${icone("telemovel")}${esc(t.t("abraNoTelemovel"))}</div>`;
  }
}

/** Uma mensagem completa (bolha, menu, reações). */
export function htmlMensagem(m: Mensagem, c: CtxMsg): string {
  const t = c.t;
  if (m.type === "system" || m.type === "call") return `<div class="sistema" id="m-${ea(m.id)}" data-id="${ea(m.id)}" role="note">${m.type === "call" ? icone("chamadas", "p") + " " : ""}${esc(m.text ?? (m.type === "call" ? t.t("chamadaPerdida") : t.t("sistema")))}</div>`;
  const nota = m.internal || m.type === "note";
  const classes = ["m", m.fromMe ? "eu" : "ele", c.cauda ? "cauda" : "", nota ? "nota" : "", c.selecionada ? "sel" : "", m.reactions.length ? "tem-reacoes" : ""].filter(Boolean).join(" ");
  const temMedia = ["image", "video", "gif", "sticker"].includes(m.type) && !m.deleted;
  let cab = "";
  if (nota) cab += `<div class="nota-cab">${icone("cadeado")}${esc(t.t("notaInterna"))} · ${esc(m.agent?.name ?? "")} · ${esc(t.t("soEquipa"))}</div>`;
  else {
    if (c.grupo && !m.fromMe && c.cauda) cab += `<div class="autor" style="color:${c.autorCor ?? corDe(m.author?.id ?? "")}">${esc(m.author?.name ?? (m.author?.id ? formatarNumero(m.author.id) : ""))}</div>`;
    if (m.fromMe && m.agent?.name && c.cauda) cab += `<div class="agente-msg" title="${ea(t.t("soEquipa"))}">${icone("contacto", "p")}${esc(m.agent.name)}</div>`;
  }
  if (m.quoted && !m.deleted) cab += `<button class="cit" data-a="ir-citacao" data-id="${ea(m.quoted.id)}"><b>${esc(m.quoted.fromMe ? t.t("voce") : (m.quoted.author ?? ""))}</b><span>${m.quoted.type && ICONE_TIPO[m.quoted.type] ? icone(ICONE_TIPO[m.quoted.type]![0], "p") : ""}${esc(textoSimples(m.quoted.preview ?? "", 120) || (m.quoted.type && ICONE_TIPO[m.quoted.type] ? t.t(ICONE_TIPO[m.quoted.type]![1]) : ""))}</span></button>`;
  let meta = "";
  if (m.scheduledFor) meta += `<span class="agendada">${icone("relogio", "p")}${esc(t.t("agendadaPara", { data: t.dataHora(m.scheduledFor) }))}</span>`;
  if (m.edited && !m.deleted) meta += `<span>${esc(t.t("editada"))}</span>`;
  if (m.starred) meta += icone("estrela", "p");
  meta += `<span>${esc(t.hora(m.timestamp))}</span>`;
  if (m.fromMe && !nota && !m.scheduledFor) meta += m.status === "falhou" ? `<button class="falha" data-a="falha" data-id="${ea(m.id)}" aria-label="${ea(t.t("naoFoiPossivelEnviar"))}">${icone("alerta")}</button>` : vistos(m.status, t);
  const corpo = htmlCorpo(m, c);
  const soImg = temMedia && !m.text;
  const reac = m.reactions.length ? (() => {
    const grupos = new Map<string, number>(); for (const r of m.reactions) grupos.set(r.emoji, (grupos.get(r.emoji) ?? 0) + 1);
    const em = [...grupos.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]).join("");
    return `<button class="reacoes" data-a="ver-reacoes" data-id="${ea(m.id)}" aria-label="${ea(t.t("reacoes"))}: ${ea(m.reactions.map((r) => r.emoji).join(" "))}">${em}${m.reactions.length > 1 ? `<small>${m.reactions.length}</small>` : ""}</button>`;
  })() : "";
  const sticker = m.type === "sticker" && !m.deleted;
  return `<div class="${classes}" id="m-${ea(m.id)}" data-id="${ea(m.id)}" data-a="${c.selecionando ? "alternar-sel" : ""}">
    ${c.selecionando ? `<span class="ck" aria-hidden="true">${c.selecionada ? icone("check", "p") : ""}</span>` : ""}
    <div class="bolha ${temMedia ? "com-media" : ""} ${sticker ? "sticker" : ""}" role="group" aria-label="${ea(m.fromMe ? t.t("voce") : (m.author?.name ?? ""))} ${ea(t.hora(m.timestamp))}">
      ${cab}${corpo}<span class="meta ${soImg ? "sobre-media" : ""}">${meta}</span>
      ${c.selecionando ? "" : `<button class="seta-msg" data-a="menu-msg" data-id="${ea(m.id)}" aria-haspopup="menu" aria-label="${ea(t.t("menu"))}">${icone("seta", "p")}</button>`}
      ${reac}
    </div>
    ${!c.selecionando && !nota && !m.deleted && c.pode("reactions") ? `<button class="reagir-rap" data-a="reagir-rapido" data-id="${ea(m.id)}" aria-label="${ea(t.t("reagir"))}">${icone("sorriso", "p")}</button>` : ""}
  </div>`;
}
