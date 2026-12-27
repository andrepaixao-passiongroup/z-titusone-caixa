import type { CSSProperties, ForwardRefExoticComponent, ReactNode, RefAttributes } from "react";

export interface SessaoCaixa { token: string; expiresAt?: string; sessionId?: string; instanceId?: string; apiUrl?: string; agent?: { id: string; name: string; role?: "viewer" | "agent" | "supervisor" | "admin" } }

export interface CaixaProps {
  /** Rota do SEU servidor que devolve a sessão de incorporação (POST /v2/embed-sessions feito do lado do servidor). */
  sessaoUrl?: string;
  /** Alternativa a `sessaoUrl`: função que devolve a sessão. */
  obterSessao?: () => Promise<SessaoCaixa>;
  instancia?: string;
  apiUrl?: string;
  /** pt-PT · pt-BR · en · es · fr · it · de (por omissão, o idioma do browser). */
  lang?: string;
  tema?: "claro" | "escuro" | "sistema" | "light" | "dark" | "system";
  /** Cor de destaque (ex.: "#FF5C7A"). */
  cor?: string;
  titulo?: string;
  logo?: string;
  densidade?: "normal" | "compacta";
  letra?: "pequena" | "normal" | "grande";
  modo?: "completo" | "bolha";
  /** Desligar funções: "-polls,-labels". */
  funcoes?: string;
  atalhos?: "on" | "off";
  historico?: "on" | "off";
  autoAtribuir?: "on" | "off";
  /** Dados fictícios, sem rede. */
  demo?: boolean;
  strings?: Record<string, string>;
  style?: CSSProperties;
  className?: string;
  id?: string;
  children?: ReactNode;
  onPronta?: (d: { agente: unknown; versao: string; demo: boolean }) => void;
  onMensagem?: (d: { chatId: string; mensagem: unknown }) => void;
  onMensagemEnviada?: (d: { chatId: string; messageId: string }) => void;
  onConversaAberta?: (d: { chatId: string; phone: string | null }) => void;
  onNaoLidas?: (d: { total: number }) => void;
  onSessaoExpirada?: () => void;
  onEstadoLigacao?: (d: { estado: "ligado" | "a-ligar" | "desligado" }) => void;
  onErro?: (d: { code?: string; message?: string }) => void;
}

export interface ElementoCaixa extends HTMLElement {
  abrirConversa(numeroOuId: string): void;
  definirIdioma(lang: string): void;
  definirTema(tema: string): void;
  terminarSessao(): Promise<void>;
  readonly versao: string;
}

export declare const Caixa: ForwardRefExoticComponent<CaixaProps & RefAttributes<ElementoCaixa>>;
export default Caixa;
