// @titusone/caixa-react — invólucro fino do Web Component <zt-caixa> (sem JSX, sem passo de compilação).
// Licença MIT. Precisa de um número Z·TitusOne: https://z.titusone.pt/comecar
import { createElement, forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from "react";
import "@titusone/caixa";

const usarEfeitoDeDesenho = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Propriedade React → evento da caixa. O callback recebe `detail` e o evento original. */
const EVENTOS = {
  onPronta: "zt:pronta",
  onMensagem: "zt:mensagem",
  onMensagemEnviada: "zt:mensagem-enviada",
  onConversaAberta: "zt:conversa-aberta",
  onNaoLidas: "zt:nao-lidas",
  onSessaoExpirada: "zt:sessao-expirada",
  onEstadoLigacao: "zt:estado-ligacao",
  onErro: "zt:erro",
};

/** Propriedade React → atributo da caixa. */
const ATRIBUTOS = {
  sessaoUrl: "sessao-url", instancia: "instancia", apiUrl: "api-url", lang: "lang", tema: "tema", cor: "cor", titulo: "titulo", logo: "logo",
  densidade: "densidade", letra: "letra", modo: "modo", funcoes: "funcoes", atalhos: "atalhos", historico: "historico", autoAtribuir: "auto-atribuir",
};

export const Caixa = forwardRef(function Caixa(props, ref) {
  const el = useRef(null);
  useImperativeHandle(ref, () => el.current, []);
  // Antes de a caixa arrancar (no mesmo ciclo em que entra na página).
  usarEfeitoDeDesenho(() => { if (el.current) el.current.obterSessao = props.obterSessao ?? null; }, [props.obterSessao]);
  usarEfeitoDeDesenho(() => { if (el.current && props.strings) el.current.strings = props.strings; }, [props.strings]);
  const deps = Object.keys(EVENTOS).map((k) => props[k]);
  useEffect(() => {
    const n = el.current; if (!n) return undefined;
    const tirar = [];
    for (const [p, ev] of Object.entries(EVENTOS)) {
      const f = props[p];
      if (typeof f === "function") { const h = (e) => f(e.detail, e); n.addEventListener(ev, h); tirar.push(() => n.removeEventListener(ev, h)); }
    }
    return () => tirar.forEach((x) => x());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  // «class» (e não className): é o nome que os Custom Elements aceitam em todas as versões do React.
  const attrs = { ref: el, style: props.style, class: props.className, id: props.id };
  for (const [p, a] of Object.entries(ATRIBUTOS)) if (props[p] !== undefined && props[p] !== null) attrs[a] = String(props[p]);
  if (props.demo) attrs.demo = "";
  return createElement("zt-caixa", attrs, props.children);
});

export default Caixa;
