/**
 * Estilos da caixa (dentro do Shadow DOM: não vazam para o site nem o site os estraga).
 * Personalização por variáveis CSS no elemento: as `--zt-*` valem para os dois temas; as `--zt-*-claro` e `--zt-*-escuro`
 * só para um. Ex.: `zt-caixa { --zt-primary: #25D366; --zt-radius: 12px; }`.
 */
const PADRAO = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><g fill="none" stroke="#888" stroke-width="1.2" opacity=".5"><circle cx="18" cy="20" r="5"/><path d="M60 12l6 10H54z"/><rect x="92" y="14" width="12" height="9" rx="2"/><path d="M14 64c4-6 10-6 14 0"/><circle cx="62" cy="62" r="2"/><path d="M96 58l8 8M104 58l-8 8"/><path d="M20 100h12M26 94v12"/><circle cx="64" cy="104" r="6"/><path d="M92 98q6-8 12 0t12 0"/></g></svg>')}")`;

export const CSS = `
:host{display:block;position:relative;height:100%;min-height:440px;font-size:14.5px;line-height:1.4;contain:layout paint;
  -webkit-text-size-adjust:100%;color-scheme:light}
:host([hidden]){display:none}
:host([data-bolha]){position:fixed;right:20px;bottom:20px;height:auto;min-height:0;z-index:2147483000;contain:none}
*,*::before,*::after{box-sizing:border-box}
button,input,textarea,select{font:inherit;color:inherit}
button{cursor:pointer;background:none;border:0;padding:0}
[hidden]{display:none!important}
.sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;margin:-1px}
.ico{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:0 0 auto;display:block}
.ico.p{width:16px;height:16px}.ico.g{width:26px;height:26px}

.raiz{
  --_p:var(--zt-primary,#F2555A);--_pt:var(--zt-primary-text,#0E1A2B);
  --_bg:var(--zt-bg-escuro,var(--zt-bg,#0A0C10));--_pn:var(--zt-panel-escuro,var(--zt-panel,#11151C));--_pn2:var(--zt-panel-2-escuro,var(--zt-panel-2,#161B24));
  --_ln:var(--zt-line-escuro,var(--zt-line,#1F2632));--_tx:var(--zt-text-escuro,var(--zt-text,#EEF2F6));--_tm:var(--zt-text-muted-escuro,var(--zt-text-muted,#9AA4B2));
  --_out:var(--zt-bubble-out-escuro,var(--zt-bubble-out,#3A1822));--_in:var(--zt-bubble-in-escuro,var(--zt-bubble-in,#1A202A));
  --_un:var(--zt-unread-escuro,var(--zt-unread,var(--_p)));--_ac:var(--zt-accent-text-escuro,var(--zt-accent-text,var(--_p)));
  --_lida:#53BDEB;--_nota:#3B3415;--_notatx:#F6E7A8;--_erro:#FF6B6B;--_ok:#3DD68C;--_hover:rgba(255,255,255,.05);--_sel:rgba(255,255,255,.09);
  --_wall:var(--zt-wallpaper-escuro,var(--zt-wallpaper,${PADRAO}));--_wallop:.06;
  --_r:var(--zt-radius,8px);--_f:var(--zt-font,Barlow,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif);
  --_sombra:0 8px 28px rgba(0,0,0,.45);--_foco:0 0 0 2px var(--_p);
  position:absolute;inset:0;display:flex;overflow:hidden;background:var(--_bg);color:var(--_tx);font-family:var(--_f);border-radius:inherit}
.raiz[data-tema="claro"]{color-scheme:light;
  --_bg:var(--zt-bg-claro,var(--zt-bg,#EEF1F4));--_pn:var(--zt-panel-claro,var(--zt-panel,#FFFFFF));--_pn2:var(--zt-panel-2-claro,var(--zt-panel-2,#F5F7F9));
  --_ln:var(--zt-line-claro,var(--zt-line,#E2E6EB));--_tx:var(--zt-text-claro,var(--zt-text,#111827));--_tm:var(--zt-text-muted-claro,var(--zt-text-muted,#5B6472));
  --_out:var(--zt-bubble-out-claro,var(--zt-bubble-out,#FDE3E4));--_in:var(--zt-bubble-in-claro,var(--zt-bubble-in,#FFFFFF));
  --_un:var(--zt-unread-claro,var(--zt-unread,#B93E45));--_ac:var(--zt-accent-text-claro,var(--zt-accent-text,#B93E45));
  --_lida:#0A84C6;--_nota:#FFF4C2;--_notatx:#4A3B00;--_erro:#C62828;--_ok:#16794A;--_hover:rgba(0,0,0,.04);--_sel:rgba(0,0,0,.07);
  --_wall:var(--zt-wallpaper-claro,var(--zt-wallpaper,${PADRAO}));--_wallop:.12;--_sombra:0 8px 28px rgba(17,24,39,.16)}
.raiz[data-letra="pequena"]{font-size:13px}.raiz[data-letra="grande"]{font-size:16.5px}
:host([data-bolha]) .raiz{position:fixed;right:20px;bottom:88px;width:min(960px,calc(100vw - 40px));height:min(680px,calc(100vh - 120px));border-radius:14px;box-shadow:var(--_sombra);border:1px solid var(--_ln)}
:host([data-bolha]) .raiz.fechada{display:none}
.bolha-btn{width:60px;height:60px;border-radius:50%;background:var(--zt-primary,#F2555A);color:var(--zt-primary-text,#0E1A2B);display:grid;place-items:center;box-shadow:0 6px 20px rgba(0,0,0,.35);position:relative}
.bolha-btn .cont{position:absolute;top:-4px;right:-4px}
:focus{outline:none}
:focus-visible{outline:none;box-shadow:var(--_foco);border-radius:6px}
a{color:var(--_ac)}

/* ---------------- trilho de ícones */
.trilho{width:64px;flex:0 0 64px;background:var(--_pn);border-right:1px solid var(--_ln);display:flex;flex-direction:column;align-items:center;padding:12px 0;gap:6px}
.trilho .bt{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:var(--_tm);position:relative}
.trilho .bt:hover{background:var(--_hover);color:var(--_tx)}
.trilho .bt[aria-current="true"]{background:var(--_sel);color:var(--_tx)}
.trilho .cont{position:absolute;top:2px;right:0}
.trilho .fim{margin-top:auto;display:flex;flex-direction:column;gap:6px;align-items:center}

/* ---------------- colunas */
.col-lista{position:relative;flex:0 0 30%;min-width:340px;max-width:480px;display:flex;flex-direction:column;background:var(--_pn);border-right:1px solid var(--_ln);min-height:0}
.col-conversa{position:relative;flex:1 1 auto;min-width:0;display:flex;flex-direction:column;min-height:0;background:var(--_bg)}
.col-painel{flex:0 0 380px;max-width:380px;display:flex;flex-direction:column;background:var(--_pn);border-left:1px solid var(--_ln);min-height:0}
.raiz[data-largura="larga"] .col-painel{position:absolute;right:0;top:0;bottom:0;z-index:6;box-shadow:var(--_sombra)}
.raiz[data-largura="media"] .trilho,.raiz[data-largura="estreita"] .trilho{display:none}
.raiz[data-largura="media"] .col-lista{min-width:300px;flex-basis:38%}
.raiz[data-largura="media"] .col-painel{position:absolute;inset:0 0 0 auto;width:min(380px,62%);z-index:6;box-shadow:var(--_sombra)}
.raiz[data-largura="estreita"] .col-lista,.raiz[data-largura="estreita"] .col-conversa,.raiz[data-largura="estreita"] .col-painel{position:absolute;inset:0;max-width:none;min-width:0;width:100%;flex:none;border:0}
.raiz[data-largura="estreita"][data-ecra="lista"] .col-conversa,.raiz[data-largura="estreita"][data-ecra="lista"] .col-painel{display:none}
.raiz[data-largura="estreita"][data-ecra="conversa"] .col-lista,.raiz[data-largura="estreita"][data-ecra="conversa"] .col-painel{display:none}
.raiz[data-largura="estreita"][data-ecra="painel"] .col-lista{display:none}
.raiz[data-largura="estreita"][data-ecra="painel"] .col-painel{z-index:7}
.raiz:not([data-largura="estreita"]) .so-estreita{display:none!important}

/* ---------------- cabeçalhos */
.cab{height:60px;flex:0 0 60px;display:flex;align-items:center;gap:6px;padding:0 12px 0 16px;background:var(--_pn);border-bottom:1px solid var(--_ln)}
.cab h2{font-size:1.45em;font-weight:700;margin:0;flex:1;letter-spacing:.005em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cab .logo{height:28px;max-width:120px;object-fit:contain;margin-right:6px}
.bti{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:var(--_tm);flex:0 0 auto;position:relative}
.bti:hover{background:var(--_hover);color:var(--_tx)}
.bti[aria-expanded="true"],.bti[aria-pressed="true"]{background:var(--_sel);color:var(--_tx)}
.bti:disabled{opacity:.4;cursor:default}
.raiz[data-largura="estreita"] .bti{width:44px;height:44px}

/* ---------------- faixas */
.faixa{display:flex;gap:10px;align-items:flex-start;padding:10px 14px;font-size:.9em;background:#4A3A0A;color:#FDE9A6;border-bottom:1px solid rgba(0,0,0,.2)}
.raiz[data-tema="claro"] .faixa{background:#FFF3C4;color:#5C4500}
.faixa.erro{background:#4A1414;color:#FFD2D2}.raiz[data-tema="claro"] .faixa.erro{background:#FDE2E2;color:#7A1010}
.faixa .ico{width:18px;height:18px;margin-top:1px}
.progresso{height:3px;background:linear-gradient(90deg,transparent,var(--_p),transparent);background-size:50% 100%;animation:prog 1.1s linear infinite}
@keyframes prog{from{background-position:-50% 0}to{background-position:150% 0}}

/* ---------------- pesquisa e pastilhas */
.pesq{padding:8px 12px 4px;background:var(--_pn)}
.pesq label{display:flex;align-items:center;gap:10px;height:38px;border-radius:10px;background:var(--_pn2);padding:0 12px;color:var(--_tm);border:1px solid transparent}
.pesq label:focus-within{border-color:var(--_p)}
.pesq input{flex:1;min-width:0;border:0;background:none;outline:none;color:var(--_tx);font-size:.97em}
.pesq input::placeholder{color:var(--_tm)}
.pesq input::-webkit-search-cancel-button{display:none}
.pastilhas{display:flex;gap:6px;padding:6px 12px 8px;overflow-x:auto;scrollbar-width:none;background:var(--_pn);flex:0 0 auto}
.pastilhas::-webkit-scrollbar{display:none}
.pastilha{height:30px;padding:0 12px;border-radius:999px;background:var(--_pn2);color:var(--_tm);font-size:.9em;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--_ln)}
.pastilha:hover{color:var(--_tx)}
.pastilha[aria-pressed="true"]{background:color-mix(in srgb,var(--_p) 22%,transparent);color:var(--_tx);border-color:color-mix(in srgb,var(--_p) 55%,transparent)}
.pastilha .pt{width:8px;height:8px;border-radius:50%}
.sep-pastilhas{width:1px;flex:0 0 1px;background:var(--_ln);margin:4px 2px}
.raiz[data-largura="estreita"] .pastilha{height:34px}

/* ---------------- lista de conversas */
.lista-sc{flex:1;overflow-y:auto;overscroll-behavior:contain;min-height:0;scrollbar-width:thin}
.lista{list-style:none;margin:0;padding:0}
.lista li{position:relative}
.linha{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:0 12px 0 14px;height:72px;color:var(--_tx);position:relative}
.raiz[data-densidade="compacta"] .linha{height:60px}
.linha:hover,.linha:focus-visible{background:var(--_hover)}
.linha[aria-current="true"]{background:var(--_sel)}
.linha:focus-visible{box-shadow:inset 0 0 0 2px var(--_p);border-radius:0}
.linha .corpo{flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:center;gap:3px;border-bottom:1px solid var(--_ln);padding-right:2px}
.linha .l1,.linha .l2{display:flex;align-items:center;gap:6px;min-width:0}
.linha .nome{flex:1;min-width:0;font-weight:500;font-size:1.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.linha .hora{font-size:.8em;color:var(--_tm);flex:0 0 auto}
.linha.porler .hora{color:var(--_un);font-weight:600}
.linha .prev{flex:1;min-width:0;color:var(--_tm);font-size:.92em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:flex;align-items:center;gap:4px}
.linha .prev .ico{width:16px;height:16px}
.linha .prev .verde{color:var(--_un);font-weight:500}
.linha .prev .rasc{color:var(--_un)}
.linha .marcas{display:flex;align-items:center;gap:5px;color:var(--_tm);flex:0 0 auto}
.linha .marcas .ico{width:16px;height:16px}
.cont{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--_un);color:var(--_pt);font-size:.75em;font-weight:700;display:inline-grid;place-items:center}
.raiz[data-tema="claro"] .cont{color:#fff}
.cont.cinza{background:var(--_tm);color:var(--_pn)}
.ponto{width:12px;height:12px;border-radius:50%;background:var(--_un)}
.etq-pt{width:9px;height:9px;border-radius:50%;display:inline-block}
.mini-ag{width:18px;height:18px;border-radius:50%;font-size:9px;display:grid;place-items:center;font-weight:700;color:#fff}
.seta-linha{position:absolute;right:10px;bottom:12px;width:28px;height:24px;border-radius:6px;display:grid;place-items:center;color:var(--_tm);background:var(--_pn);opacity:0;transform:translateX(6px);transition:opacity .12s,transform .12s}
li:hover .seta-linha,.seta-linha:focus-visible,.seta-linha[aria-expanded="true"]{opacity:1;transform:none}
.raiz[data-largura="estreita"] .seta-linha{display:none}
.linha-arq{display:flex;align-items:center;gap:22px;width:100%;height:52px;padding:0 20px 0 26px;color:var(--_tx);font-weight:500}
.linha-arq:hover{background:var(--_hover)}
.linha-arq .ico{color:var(--_ac)}
.linha-arq .n{margin-left:auto;color:var(--_un);font-size:.85em;font-weight:600}
.vazio{padding:40px 24px;text-align:center;color:var(--_tm)}
.vazio .btp{margin-top:14px}
.esq{height:72px;display:flex;align-items:center;gap:12px;padding:0 14px}
.esq i{display:block;border-radius:8px;background:var(--_pn2);animation:pulsar 1.2s ease-in-out infinite}
@keyframes pulsar{50%{opacity:.45}}
.tit-bloco{padding:14px 18px 6px;color:var(--_ac);font-size:.82em;font-weight:600;letter-spacing:.06em;text-transform:uppercase}
.res-msg{display:block;width:100%;text-align:left;padding:10px 16px;border-bottom:1px solid var(--_ln);color:var(--_tx)}
.res-msg:hover,.res-msg:focus-visible{background:var(--_hover)}
.res-msg .l1{display:flex;justify-content:space-between;gap:8px;font-size:.92em}
.res-msg .l1 span{color:var(--_tm);font-size:.85em}
.res-msg .tx{color:var(--_tm);font-size:.9em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.res-msg mark{background:none;color:var(--_tx);font-weight:700}
.rodape-zt{display:flex;align-items:center;justify-content:center;gap:6px;padding:14px 12px 18px;font-size:11.5px;color:var(--_tm);text-decoration:none}
.rodape-zt:hover{color:var(--_tx)}
.marca-zt{width:16px;height:16px;display:block;flex:0 0 auto}

/* ---------------- avatares */
.av{flex:0 0 auto;width:49px;height:49px;border-radius:50%;display:grid;place-items:center;font-weight:600;color:#fff;font-size:1.05em;overflow:hidden;background:#6B7585;user-select:none}
.av img{width:100%;height:100%;object-fit:cover}
.av.am{width:40px;height:40px;font-size:.95em}.av.ap{width:28px;height:28px;font-size:.72em}.av.ag{width:200px;height:200px;font-size:3.6em}
.av .ico{width:60%;height:60%}

/* ---------------- painéis que deslizam sobre a lista */
.sobre{position:absolute;inset:0;background:var(--_pn);z-index:5;display:flex;flex-direction:column;animation:entrar .16s ease-out}
@keyframes entrar{from{transform:translateX(-12px);opacity:.4}}
.sobre .cab{gap:14px}
.sobre .cab h2{font-size:1.15em}
.item{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:10px 16px;color:var(--_tx);min-height:56px}
.item:hover,.item:focus-visible{background:var(--_hover)}
.item .sub{color:var(--_tm);font-size:.88em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.item .tx{flex:1;min-width:0}
.item .redondo{width:44px;height:44px;border-radius:50%;background:var(--_p);color:var(--_pt);display:grid;place-items:center;flex:0 0 auto}
.form-num{display:flex;gap:8px;padding:6px 16px 12px}
.campo{flex:1;min-width:0;height:40px;border-radius:8px;border:1px solid var(--_ln);background:var(--_pn2);padding:0 12px;color:var(--_tx)}
.campo:focus{border-color:var(--_p);outline:none}
textarea.campo{height:auto;min-height:70px;padding:10px 12px;resize:vertical}
.nota-peq{padding:4px 16px 10px;color:var(--_tm);font-size:.85em}
.btp{height:40px;padding:0 18px;border-radius:8px;background:var(--_p);color:var(--_pt);font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap}
.btp:hover{filter:brightness(1.07)}
.btp:disabled{opacity:.5;cursor:default}
.bts{height:40px;padding:0 16px;border-radius:8px;border:1px solid var(--_ln);color:var(--_tx);display:inline-flex;align-items:center;gap:8px;background:var(--_pn)}
.bts:hover{background:var(--_hover)}
.btp.perigo{background:var(--_erro);color:#fff}
.lnk{color:var(--_ac);font-weight:600}

/* ---------------- conversa */
.boas-vindas{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:32px;text-align:center;border-bottom:6px solid var(--_p);background:var(--_pn2)}
.boas-vindas img.logo-bv{max-width:140px;max-height:90px;object-fit:contain}
.boas-vindas .marca-bv{display:block;width:128px;height:125px}
.gorila-zt{display:block;width:128px;height:125px}
.raiz[data-tema="escuro"] .gorila-claro,.raiz[data-tema="claro"] .gorila-escuro{display:none}
.boas-vindas h2{margin:0;font-size:1.9em;font-weight:300}
.boas-vindas p{margin:0;max-width:460px;color:var(--_tm)}
.boas-vindas .rodape-zt{margin-top:22px}
.boas-vindas .demo{font-size:.82em;color:var(--_tm);border:1px dashed var(--_ln);border-radius:999px;padding:4px 12px}
.cab-conv{gap:4px;padding-left:10px}
.cab-conv .quem{flex:1;min-width:0;display:flex;align-items:center;gap:12px;text-align:left;padding:6px 6px;border-radius:8px;color:var(--_tx)}
.cab-conv .quem:hover{background:var(--_hover)}
.cab-conv .nm{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cab-conv .st{font-size:.82em;color:var(--_tm);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cab-conv .st.verde{color:var(--_un)}
.cab-conv .tx{min-width:0;display:flex;flex-direction:column}
.colisao{font-size:.78em;color:var(--_ac);background:color-mix(in srgb,var(--_p) 15%,transparent);border-radius:999px;padding:3px 10px;white-space:nowrap}
.bt-atr{height:34px;border-radius:999px;border:1px solid var(--_ln);display:inline-flex;align-items:center;gap:6px;padding:0 10px 0 4px;color:var(--_tx);font-size:.86em;white-space:nowrap}
.bt-atr:hover{background:var(--_hover)}
.bt-atr.vazio{padding-left:10px}
.bt-est{height:34px;border-radius:999px;border:1px solid var(--_ln);display:inline-flex;align-items:center;gap:6px;padding:0 10px;font-size:.86em;white-space:nowrap;color:var(--_tx)}
.bt-est .pt{width:8px;height:8px;border-radius:50%}
.bt-est:hover{background:var(--_hover)}
.raiz[data-largura="estreita"] .bt-atr span.t,.raiz[data-largura="estreita"] .bt-est span.t{display:none}.raiz[data-largura="estreita"] .bt-atr{padding:0 4px}
.fixadas{display:flex;align-items:center;gap:10px;padding:8px 16px;background:var(--_pn);border-bottom:1px solid var(--_ln);text-align:left;width:100%;color:var(--_tx);font-size:.9em}
.fixadas .ico{color:var(--_tm)}
.fixadas .tx{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fixadas small{color:var(--_ac);display:block;font-size:.8em}
.area{position:relative;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:thin}
.area::before{content:"";position:fixed;inset:0;pointer-events:none}
.fundo{position:absolute;inset:0;pointer-events:none;background-image:var(--_wall);background-size:240px;opacity:var(--_wallop)}
.col-conversa .fundo-wrap{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.msgs{position:relative;padding:12px 5% 10px;display:flex;flex-direction:column;min-height:100%}
.raiz[data-largura="estreita"] .msgs{padding:10px 10px 8px}
.carregar-antigas{align-self:center;margin:6px 0 10px;font-size:.85em;color:var(--_ac);padding:6px 12px;border-radius:999px;background:var(--_pn)}
.dia{position:sticky;top:6px;z-index:2;align-self:center;margin:10px 0;pointer-events:none}
.dia span{display:inline-block;background:var(--_pn);color:var(--_tm);font-size:.78em;padding:5px 12px;border-radius:8px;box-shadow:0 1px 1px rgba(0,0,0,.15);text-transform:uppercase;letter-spacing:.03em}
.faixa-porler{align-self:stretch;text-align:center;margin:10px -5%;padding:6px;background:color-mix(in srgb,var(--_pn) 85%,transparent);color:var(--_ac);font-size:.82em;font-weight:600}
.sistema{align-self:center;max-width:80%;text-align:center;margin:6px 0;background:var(--_pn);color:var(--_tm);font-size:.82em;padding:6px 12px;border-radius:8px}
.m{display:flex;align-items:flex-start;gap:6px;margin-top:2px;position:relative;max-width:100%}
.m.cauda{margin-top:10px}
.m.eu{flex-direction:row-reverse}
.m.sel{background:color-mix(in srgb,var(--_p) 14%,transparent);border-radius:6px}
.m .ck{align-self:center;width:22px;height:22px;flex:0 0 22px;border-radius:5px;border:2px solid var(--_tm);display:grid;place-items:center;margin:0 6px}
.m.sel .ck{background:var(--_p);border-color:var(--_p);color:var(--_pt)}
.bolha{position:relative;max-width:min(65%,560px);min-width:84px;background:var(--_in);border-radius:var(--_r);padding:6px 8px 8px 9px;box-shadow:0 1px .5px rgba(0,0,0,.18);word-wrap:break-word;overflow-wrap:anywhere}
.raiz[data-largura="estreita"] .bolha{max-width:85%}
.m.eu .bolha{background:var(--_out)}
.m.cauda .bolha{border-top-left-radius:0}
.m.eu.cauda .bolha{border-top-left-radius:var(--_r);border-top-right-radius:0}
.m.cauda .bolha::before{content:"";position:absolute;top:0;left:-8px;width:8px;height:13px;background:var(--_in);clip-path:polygon(0 0,100% 0,100% 100%)}
.m.eu.cauda .bolha::before{left:auto;right:-8px;background:var(--_out);clip-path:polygon(0 0,100% 0,0 100%)}
.m.nota .bolha{background:var(--_nota);color:var(--_notatx);border:1px dashed color-mix(in srgb,var(--_notatx) 40%,transparent)}
.m.nota.cauda .bolha::before{background:var(--_nota)}
.nota-cab{display:flex;align-items:center;gap:6px;font-size:.76em;font-weight:600;margin-bottom:3px;opacity:.85}
.nota-cab .ico{width:13px;height:13px}
.autor{font-size:.82em;font-weight:600;margin-bottom:2px}
.agente-msg{font-size:.72em;color:var(--_tm);margin-bottom:2px;display:flex;gap:4px;align-items:center}
.texto{white-space:normal;padding-right:2px}
.texto.grande1{font-size:2.6em;line-height:1.15}.texto.grande2{font-size:2.1em}.texto.grande3{font-size:1.8em}
.texto code{font-family:ui-monospace,Consolas,Menlo,monospace;font-size:.9em;background:rgba(127,127,127,.18);padding:1px 4px;border-radius:4px}
.texto pre{margin:4px 0;padding:8px;background:rgba(127,127,127,.15);border-radius:6px;overflow-x:auto;white-space:pre}
.texto pre code{background:none;padding:0}
.texto ul,.texto ol{margin:2px 0;padding-left:20px}
.texto blockquote{margin:2px 0;padding-left:10px;border-left:3px solid var(--_tm);color:var(--_tm)}
.texto a{word-break:break-all}
.mencao{color:var(--_ac);font-weight:500}
.apagada{font-style:italic;color:var(--_tm);display:flex;align-items:center;gap:6px}
.meta{float:right;display:inline-flex;align-items:center;gap:3px;margin:6px 0 -4px 10px;font-size:.7em;color:var(--_tm);white-space:nowrap;position:relative;top:4px}
.meta.sobre-media{position:absolute;right:8px;bottom:8px;top:auto;margin:0;background:rgba(0,0,0,.45);color:#fff;padding:2px 6px;border-radius:8px}
.vistos{display:inline-flex}
.vistos .ico{width:17px;height:17px}
.vistos[data-e="lida"],.vistos[data-e="ouvida"]{color:var(--_lida)}
.falha{color:var(--_erro);display:inline-flex;align-items:center;gap:4px;font-weight:600}
.falha .ico{width:16px;height:16px}
.seta-msg{position:absolute;top:2px;right:3px;width:26px;height:22px;border-radius:6px;display:grid;place-items:center;color:var(--_tm);opacity:0;background:inherit;z-index:1}
.bolha:hover .seta-msg,.seta-msg:focus-visible,.seta-msg[aria-expanded="true"]{opacity:1}
.reagir-rap{align-self:center;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;color:var(--_tm);background:var(--_pn);opacity:0;transition:opacity .1s}
.m:hover .reagir-rap,.reagir-rap:focus-visible{opacity:1}
.raiz[data-largura="estreita"] .reagir-rap,.raiz[data-largura="estreita"] .seta-msg{display:none}
.reacoes{position:absolute;bottom:-14px;display:inline-flex;align-items:center;gap:2px;background:var(--_pn);border:1px solid var(--_ln);border-radius:999px;padding:1px 6px;font-size:.85em;box-shadow:0 1px 2px rgba(0,0,0,.2);color:var(--_tx);z-index:1}
.m.eu .reacoes{right:10px}.m:not(.eu) .reacoes{left:10px}
.m.tem-reacoes{margin-bottom:16px}
.reacoes small{color:var(--_tm);font-size:.8em;margin-left:2px}
.cit{display:block;width:100%;text-align:left;background:rgba(127,127,127,.16);border-left:4px solid var(--_ac);border-radius:6px;padding:5px 8px;margin:0 0 5px;font-size:.88em;color:var(--_tx)}
.cit b{display:block;color:var(--_ac);font-size:.92em;font-weight:600}
.cit span{color:var(--_tm);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.realce .bolha{animation:realce 2s ease-out}
@keyframes realce{0%,40%{box-shadow:0 0 0 3px var(--_p)}100%{box-shadow:0 1px .5px rgba(0,0,0,.18)}}
.media-img{display:block;position:relative;margin:-3px -5px 3px -6px;border-radius:6px;overflow:hidden;background:rgba(127,127,127,.15);min-height:120px;width:calc(100% + 11px)}
.media-img img,.media-img .ph{display:block;width:100%;max-height:340px;object-fit:cover}
.media-img .ph{height:200px}
.media-img .play{position:absolute;inset:0;display:grid;place-items:center}
.media-img .play span{width:52px;height:52px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;display:grid;place-items:center}
.media-img .dur{position:absolute;left:8px;bottom:8px;color:#fff;font-size:.75em;background:rgba(0,0,0,.45);padding:1px 6px;border-radius:6px}
.bolha.com-media{padding:3px 3px 6px}
.bolha.com-media .legenda{padding:3px 5px 0}
.sticker{background:none!important;box-shadow:none!important}
.sticker img{max-width:160px}
.voz{display:flex;align-items:center;gap:10px;min-width:240px;padding:4px 2px 0}
.voz .tocar{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:var(--_tm);flex:0 0 auto}
.voz .tocar .ico{width:24px;height:24px}
.voz .onda{flex:1;height:30px;display:flex;align-items:center;gap:2px;cursor:pointer;position:relative}
.voz .onda i{flex:1;background:var(--_tm);opacity:.55;border-radius:2px;min-height:3px}
.voz .onda i.ja{opacity:1;background:var(--_ac)}
.voz .info{display:flex;justify-content:space-between;font-size:.72em;color:var(--_tm);margin-top:2px;padding-left:48px}
.voz .vel{font-size:.78em;font-weight:700;border-radius:999px;padding:2px 7px;background:rgba(127,127,127,.25);color:var(--_tx)}
.voz .mic{position:relative}
.voz .mic .ico{width:14px;height:14px;position:absolute;right:-4px;bottom:-2px;color:var(--_tm)}
.voz .mic.ouvida .ico{color:var(--_lida)}
.doc{display:flex;align-items:center;gap:12px;background:rgba(127,127,127,.14);border-radius:6px;padding:10px;margin-bottom:4px;min-width:240px;text-align:left;width:100%;color:var(--_tx)}
.doc .ext{width:34px;height:40px;border-radius:4px;background:#E5484D;color:#fff;font-size:.66em;font-weight:700;display:grid;place-items:end center;padding-bottom:5px;flex:0 0 auto}
.doc .tx{flex:1;min-width:0}
.doc .nm{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.doc .sub{display:block;font-size:.76em;color:var(--_tm);margin-top:2px}
.mapa{display:block;width:260px;max-width:100%;height:140px;border-radius:6px;margin:-2px -4px 4px;position:relative;overflow:hidden;
  background:linear-gradient(0deg,rgba(127,127,127,.12) 1px,transparent 1px) 0 0/22px 22px,linear-gradient(90deg,rgba(127,127,127,.12) 1px,transparent 1px) 0 0/22px 22px,linear-gradient(135deg,#2B4A3A,#1E3550)}
.raiz[data-tema="claro"] .mapa{background-color:#DCEBDD;background-image:linear-gradient(0deg,rgba(0,0,0,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.06) 1px,transparent 1px),linear-gradient(135deg,#D7EBD8,#CFE0F0)}
.mapa .pino{position:absolute;left:50%;top:50%;transform:translate(-50%,-100%);color:var(--_erro)}
.mapa .pino .ico{width:34px;height:34px;fill:currentColor;stroke:#fff}
.local-tx{font-size:.9em}.local-tx small{display:block;color:var(--_tm)}
.cartao{min-width:240px}
.cartao .topo{display:flex;align-items:center;gap:10px;padding:4px 2px 8px;border-bottom:1px solid rgba(127,127,127,.25)}
.cartao .acoes{display:flex}
.cartao .acoes button{flex:1;padding:9px 0 3px;color:var(--_ac);font-weight:600;font-size:.9em}
.sond{min-width:260px}
.sond h4{margin:2px 0 4px;font-size:1em}
.sond .dica{font-size:.76em;color:var(--_tm);margin-bottom:6px}
.sond .op{display:block;width:100%;text-align:left;padding:6px 0;color:var(--_tx)}
.sond .op .l{display:flex;align-items:center;gap:8px}
.sond .op .r{width:18px;height:18px;border-radius:50%;border:2px solid var(--_tm);flex:0 0 auto;display:grid;place-items:center}
.sond .op.mul .r{border-radius:4px}
.sond .op.minha .r{background:var(--_ac);border-color:var(--_ac);color:var(--_pt)}
.sond .op .n{margin-left:auto;font-size:.85em;color:var(--_tm)}
.sond .barra{display:block;height:6px!important;padding:0!important;min-height:0;line-height:0;font-size:0;border-radius:3px;background:rgba(127,127,127,.25);margin:5px 0 0 26px;overflow:hidden}
.sond .barra i{display:block;height:6px;min-width:0;background:var(--_ac);border-radius:3px;transition:width .3s}
.sond .ver{display:block;width:100%;padding:8px 0 0;border-top:1px solid rgba(127,127,127,.25);margin-top:6px;color:var(--_ac);font-weight:600;font-size:.9em}
.inter .corpo-i{margin-bottom:4px}
.inter .rod{font-size:.78em;color:var(--_tm)}
.inter .bts-i{display:flex;flex-direction:column;margin:6px -8px -8px -9px;border-top:1px solid rgba(127,127,127,.25)}
.inter .bts-i span,.inter .bts-i button{display:flex;align-items:center;justify-content:center;gap:6px;padding:9px;color:var(--_ac);font-weight:600;font-size:.92em;border-top:1px solid rgba(127,127,127,.18)}
.inter .bts-i > :first-child{border-top:0}
.carrossel{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;max-width:min(560px,100%);padding-bottom:4px}
.carrossel .cart{flex:0 0 220px;scroll-snap-align:start;background:var(--_in);border-radius:var(--_r);overflow:hidden;border:1px solid var(--_ln)}
.m.eu .carrossel .cart{background:var(--_out)}
.carrossel .cart img{width:100%;height:130px;object-fit:cover;display:block}
.carrossel .cart .c{padding:8px 10px}
.carrossel .cart b{display:block}
.carrossel .cart span.b{display:block;text-align:center;color:var(--_ac);font-weight:600;padding:8px;border-top:1px solid rgba(127,127,127,.2)}
.resp-botao{font-size:.74em;color:var(--_tm);display:flex;align-items:center;gap:4px;margin-bottom:2px}
.ver1{display:flex;align-items:center;gap:8px;color:var(--_tm);font-style:italic}
.agendada{color:var(--_ac);display:inline-flex;gap:3px;align-items:center}
.ir-fim{position:absolute;right:18px;bottom:84px;width:42px;height:42px;border-radius:50%;background:var(--_pn);color:var(--_tm);display:grid;place-items:center;box-shadow:var(--_sombra);z-index:3}
.ir-fim .cont{position:absolute;top:-8px;right:-4px}
.largar{position:absolute;inset:0;z-index:8;background:color-mix(in srgb,var(--_bg) 86%,transparent);border:3px dashed var(--_p);display:grid;place-items:center;font-size:1.3em;color:var(--_tx);pointer-events:none}

/* ---------------- compositor */
.comp{flex:0 0 auto;background:var(--_pn);border-top:1px solid var(--_ln);position:relative;padding-bottom:env(safe-area-inset-bottom)}
.comp.nota{background:color-mix(in srgb,var(--_nota) 70%,var(--_pn))}
.modos{display:flex;gap:4px;padding:8px 14px 0}
.modos button{height:28px;padding:0 12px;display:inline-flex;align-items:center;gap:6px;border-radius:999px;font-size:.85em;color:var(--_tm);border:1px solid var(--_ln)}
.modos button[aria-pressed="true"]{color:var(--_tx);background:var(--_sel);border-color:transparent}
.modos button.nota[aria-pressed="true"]{background:var(--_nota);color:var(--_notatx)}
.previa{display:flex;align-items:center;gap:8px;margin:8px 14px 0;padding:6px 6px 6px 10px;background:rgba(127,127,127,.14);border-left:4px solid var(--_ac);border-radius:6px}
.previa .tx{flex:1;min-width:0;font-size:.88em}
.previa b{color:var(--_ac);display:block;font-size:.92em}
.previa span{color:var(--_tm);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.barra{display:flex;align-items:flex-end;gap:6px;padding:8px 10px 10px}
.caixa-tx{flex:1;min-width:0;display:flex;align-items:flex-end;background:var(--_pn2);border-radius:10px;border:1px solid var(--_ln);padding:0 4px}
.caixa-tx:focus-within{border-color:color-mix(in srgb,var(--_p) 60%,var(--_ln))}
.caixa-tx textarea{flex:1;min-width:0;resize:none;border:0;outline:none;background:none;color:var(--_tx);padding:10px 8px;max-height:40vh;min-height:42px;line-height:1.38;font-size:1em;overflow-y:auto}
.caixa-tx textarea::placeholder{color:var(--_tm)}
.caixa-tx textarea:focus-visible{box-shadow:none}
.caixa-tx .bti{width:40px;height:42px;border-radius:8px}
.bt-enviar{width:46px;height:46px;border-radius:50%;background:var(--_p);color:var(--_pt);display:grid;place-items:center;flex:0 0 auto}
.bt-enviar:disabled{opacity:.5}
.bt-enviar.mic{background:transparent;color:var(--_tm)}
.bt-enviar.mic:hover{background:var(--_hover);color:var(--_tx)}
.bloqueio{display:flex;align-items:center;justify-content:center;gap:8px;padding:16px;text-align:center;color:var(--_tm);font-size:.92em}
.bloqueio .ico{width:18px;height:18px}
.gravar{display:flex;align-items:center;gap:12px;padding:8px 12px 10px;min-height:62px}
.gravar .rec{width:10px;height:10px;border-radius:50%;background:var(--_erro);animation:pulsar 1s infinite}
.gravar .tempo{font-variant-numeric:tabular-nums;min-width:44px}
.gravar .niveis{flex:1;height:28px;display:flex;align-items:center;gap:2px;overflow:hidden;justify-content:flex-end}
.gravar .niveis i{width:3px;flex:0 0 3px;background:var(--_tm);border-radius:2px}
.sugest{position:absolute;left:12px;right:12px;bottom:100%;margin-bottom:6px;max-height:260px;overflow-y:auto;background:var(--_pn);border:1px solid var(--_ln);border-radius:10px;box-shadow:var(--_sombra);z-index:9;padding:6px 0}
.sugest .op{display:flex;gap:10px;align-items:baseline;width:100%;text-align:left;padding:8px 14px;color:var(--_tx)}
.sugest .op[aria-selected="true"],.sugest .op:hover{background:var(--_sel)}
.sugest .op code{color:var(--_ac);font-weight:600}
.sugest .op span{color:var(--_tm);font-size:.88em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

/* ---------------- painel direito */
.painel-sc{flex:1;overflow-y:auto;min-height:0;background:var(--_bg)}
.bloco{background:var(--_pn);padding:16px 22px;margin-bottom:8px}
.bloco.centro{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:26px 22px}
.bloco h3{margin:0 0 10px;font-size:.9em;color:var(--_tm);font-weight:500;display:flex;justify-content:space-between;align-items:center}
.bloco .grande{font-size:1.4em;font-weight:500}
.bloco .sub{color:var(--_tm)}
.bloco .lin{display:flex;align-items:center;gap:14px;padding:10px 0;width:100%;text-align:left;color:var(--_tx)}
.bloco .lin.perigo{color:var(--_erro)}
.bloco .lin .ico{color:var(--_tm)}.bloco .lin.perigo .ico{color:var(--_erro)}
.bloco .lin .d{margin-left:auto;color:var(--_tm);font-size:.9em}
.miniaturas{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.miniaturas button{aspect-ratio:1;border-radius:6px;overflow:hidden;background:rgba(127,127,127,.15)}
.miniaturas img{width:100%;height:100%;object-fit:cover;display:block}
.etqs{display:flex;flex-wrap:wrap;gap:6px}
.etq{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:999px;border:1px solid var(--_ln);font-size:.85em}
.nota-it{background:var(--_nota);color:var(--_notatx);border-radius:8px;padding:8px 10px;margin-bottom:8px;font-size:.92em;position:relative}
.nota-it small{display:block;opacity:.75;font-size:.8em;margin-top:4px}
.nota-it button{position:absolute;top:4px;right:4px;width:26px;height:26px;border-radius:6px;display:grid;place-items:center;color:inherit;opacity:.7}
.part{display:flex;align-items:center;gap:12px;padding:8px 0}
.part .adm{margin-left:auto;font-size:.75em;color:var(--_ac);border:1px solid currentColor;border-radius:4px;padding:1px 6px}
.abas{display:flex;border-bottom:1px solid var(--_ln);background:var(--_pn)}
.abas button{flex:1;padding:12px 0;color:var(--_tm);border-bottom:3px solid transparent}
.abas button[aria-selected="true"]{color:var(--_ac);border-color:var(--_ac)}
.grelha-media{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;padding:3px}
.grelha-media button{aspect-ratio:1;overflow:hidden;background:rgba(127,127,127,.15)}
.grelha-media img{width:100%;height:100%;object-fit:cover;display:block}
.recibo{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--_ln)}
.recibo .ico{color:var(--_lida)}
.slot-crm{display:block}

/* ---------------- menus, diálogos, painel de emojis */
.camada{position:absolute;inset:0;pointer-events:none;z-index:20}
.camada > *{pointer-events:auto}
.menu{position:absolute;min-width:220px;max-width:300px;background:var(--_pn);border:1px solid var(--_ln);border-radius:10px;box-shadow:var(--_sombra);padding:6px 0;animation:abrir .1s ease-out;max-height:70vh;overflow-y:auto}
@keyframes abrir{from{opacity:0;transform:scale(.97)}}
.menu [role="menuitem"],.menu [role="menuitemcheckbox"],.menu [role="menuitemradio"]{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:9px 16px;color:var(--_tx);font-size:.95em;min-height:40px}
.menu [role^="menuitem"]:hover,.menu [role^="menuitem"]:focus{background:var(--_sel);outline:none}
.menu [role^="menuitem"] .ico{width:18px;height:18px;color:var(--_tm)}
.menu .perigo{color:var(--_erro)!important}.menu .perigo .ico{color:var(--_erro)!important}
.menu .tit{padding:6px 16px 4px;font-size:.78em;color:var(--_tm);text-transform:uppercase;letter-spacing:.05em}
.menu hr{border:0;border-top:1px solid var(--_ln);margin:6px 0}
.menu .marca{margin-left:auto;color:var(--_ac)}
.reacoes-rap{position:absolute;display:flex;gap:2px;background:var(--_pn);border:1px solid var(--_ln);border-radius:999px;padding:4px 6px;box-shadow:var(--_sombra)}
.reacoes-rap button{width:40px;height:40px;border-radius:50%;font-size:1.45em;display:grid;place-items:center;transition:transform .1s}
.reacoes-rap button:hover,.reacoes-rap button:focus-visible{transform:scale(1.2);background:var(--_hover)}
.reacoes-rap button.minha{background:var(--_sel)}
.reacoes-rap .mais{font-size:1em;color:var(--_tm)}
.fundo-dlg{position:absolute;inset:0;background:rgba(0,0,0,.55);display:grid;place-items:center;padding:16px;animation:fade .12s}
@keyframes fade{from{opacity:0}}
.dlg{background:var(--_pn);color:var(--_tx);border-radius:12px;box-shadow:var(--_sombra);width:min(480px,100%);max-height:calc(100% - 20px);display:flex;flex-direction:column;overflow:hidden}
.dlg.largo{width:min(640px,100%)}
.dlg header{display:flex;align-items:center;gap:10px;padding:14px 14px 10px 22px}
.dlg header h2{margin:0;font-size:1.1em;font-weight:600;flex:1}
.dlg .corpo{padding:4px 22px 14px;overflow-y:auto}
.dlg .corpo p{margin:0 0 10px;color:var(--_tm)}
.dlg footer{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;padding:12px 18px 16px}
.dlg footer.col{flex-direction:column;align-items:stretch}
.dlg footer.col button{justify-content:center}
.dlg .def{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 0;border-bottom:1px solid var(--_ln)}
.dlg .def:last-child{border-bottom:0}
.dlg .def select{height:34px;border-radius:8px;border:1px solid var(--_ln);background:var(--_pn2);padding:0 8px;color:var(--_tx)}
.dlg h3{font-size:.8em;text-transform:uppercase;letter-spacing:.06em;color:var(--_ac);margin:16px 0 4px}
.interruptor{position:relative;width:40px;height:22px;flex:0 0 40px;appearance:none;-webkit-appearance:none;background:var(--_ln);border-radius:999px;cursor:pointer;transition:background .15s;margin:0}
.interruptor::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .15s}
.interruptor:checked{background:var(--_p)}
.interruptor:checked::after{transform:translateX(18px)}
.interruptor:focus-visible{box-shadow:var(--_foco)}
table.atalhos{width:100%;border-collapse:collapse;font-size:.9em}
table.atalhos td{padding:7px 0;border-bottom:1px solid var(--_ln)}
table.atalhos td:last-child{text-align:right}
kbd{font-family:inherit;font-size:.82em;background:var(--_pn2);border:1px solid var(--_ln);border-bottom-width:2px;border-radius:5px;padding:1px 6px;margin-left:3px;white-space:nowrap}
.escolha{display:flex;align-items:center;gap:12px;padding:8px 4px;border-radius:8px;width:100%;text-align:left;color:var(--_tx)}
.escolha:hover{background:var(--_hover)}
.escolha input{accent-color:var(--_p);width:18px;height:18px}
.chips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 0}
.chip{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:999px;background:var(--_sel);font-size:.85em}
.emojis{position:absolute;width:min(360px,calc(100% - 16px));height:340px;background:var(--_pn);border:1px solid var(--_ln);border-radius:12px;box-shadow:var(--_sombra);display:flex;flex-direction:column;overflow:hidden}
.emojis .cats{display:flex;border-bottom:1px solid var(--_ln)}
.emojis .cats button{flex:1;height:40px;font-size:1.15em;border-bottom:3px solid transparent;filter:grayscale(.6)}
.emojis .cats button[aria-selected="true"]{border-color:var(--_ac);filter:none}
.emojis .pq{padding:8px}
.emojis .pq input{width:100%;height:34px;border-radius:8px;border:1px solid var(--_ln);background:var(--_pn2);padding:0 10px;color:var(--_tx)}
.emojis .gr{flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));padding:4px 8px 8px;align-content:start}
.emojis .gr button{height:38px;font-size:1.45em;border-radius:8px}
.emojis .gr button:hover,.emojis .gr button:focus-visible{background:var(--_sel)}
.emojis .gr h4{grid-column:1/-1;margin:8px 2px 4px;font-size:.75em;color:var(--_tm);text-transform:uppercase;letter-spacing:.05em}
.aviso{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);background:#1F2632;color:#EEF2F6;padding:10px 18px;border-radius:8px;box-shadow:var(--_sombra);font-size:.92em;max-width:calc(100% - 32px);animation:subir .18s ease-out;display:flex;gap:12px;align-items:center}
.raiz[data-tema="claro"] .aviso{background:#111827;color:#fff}
.aviso button{color:#FF8FA3;font-weight:600}
@keyframes subir{from{transform:translate(-50%,10px);opacity:0}}
.visor{position:absolute;inset:0;background:rgba(5,7,10,.96);display:flex;flex-direction:column;color:#fff;animation:fade .12s}
.visor header{display:flex;align-items:center;gap:8px;padding:10px 14px}
.visor header .tx{flex:1;min-width:0}
.visor header small{display:block;color:#9AA4B2}
.visor .bti{color:#C9D1DB}.visor .bti:hover{background:rgba(255,255,255,.08);color:#fff}
.visor .palco{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;position:relative;padding:8px 56px}
.visor .palco img,.visor .palco video{max-width:100%;max-height:100%;object-fit:contain;transition:transform .2s}
.visor .palco img.amp{transform:scale(1.8);cursor:zoom-out}
.visor .nav{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.1);display:grid;place-items:center;color:#fff}
.visor .nav.e{left:8px}.visor .nav.d{right:8px}
.visor .tira{display:flex;gap:6px;justify-content:center;padding:10px;overflow-x:auto}
.visor .tira button{width:52px;height:52px;flex:0 0 52px;border-radius:6px;overflow:hidden;opacity:.55;border:2px solid transparent}
.visor .tira button[aria-current="true"]{opacity:1;border-color:var(--_p)}
.visor .tira img{width:100%;height:100%;object-fit:cover}
.visor .leg{text-align:center;padding:0 20px 6px;color:#DDE3EA}
.folha{position:absolute;left:0;right:0;bottom:0;background:var(--_pn);border-radius:16px 16px 0 0;box-shadow:var(--_sombra);padding:8px 0 calc(10px + env(safe-area-inset-bottom));animation:folha .18s ease-out;max-height:80%;overflow-y:auto}
.folha::before{content:"";display:block;width:40px;height:4px;border-radius:2px;background:var(--_ln);margin:4px auto 8px}
@keyframes folha{from{transform:translateY(40px);opacity:.3}}
.mini-tocar{display:flex;align-items:center;gap:10px;padding:6px 14px;background:var(--_pn2);border-bottom:1px solid var(--_ln);font-size:.85em}
.mini-tocar .tx{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
@media (forced-colors:active){.bolha,.menu,.dlg{border:1px solid CanvasText}}
`;
