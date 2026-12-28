# Alterações

## 1.1.3 — 28-12-2026

- O símbolo «com Z·TitusOne» passa a ser o gorila poligonal original (nunca a silhueta).

## 1.1.2 — 28-12-2026

- Sondagens: barra fina (6 px), sem o espaçamento herdado da barra de escrever.

## 1.1.1 — 28-12-2026

- Sondagens: as barras de votos voltam a mostrar a proporção (a altura da barra era anulada).

## 1.1.0 — 28-12-2026

Usa o que a API v2 do Z·TitusOne passou a dar (lote H). Sem mudanças de atributos nem de eventos para quem incorpora.

- Nova conversa: confirma no WhatsApp se o número existe (`POST /contacts/check`) antes de a abrir; com o número desligado deixa abrir e o envio explica.
- Histórico com as reações de cada mensagem (já não aparecem linhas soltas de reação ou de voto).
- Conteúdo estruturado da API: botões, listas, modelos e carrossel (com miniaturas), localização, cartões de contacto, sondagem (pergunta logo; votos a seguir), eventos, notas de voz com a onda.
- Grupos: nome de quem escreve, nomes nas menções, participantes com administradores no cabeçalho e no painel.
- Citações com o nome de quem foi citado e o tipo (nota de voz, foto…).
- Favoritas guardadas no servidor (partilhadas pela equipa); as que estavam só no browser passam para lá uma vez.
- «Adiar até…» (estado `snoozed`): a conversa volta sozinha a aberta na hora marcada ou quando chega mensagem; eventos `chat.status_changed` e `note.deleted`.

## 1.0.0 — 27-12-2026

Primeira versão pública.

- `<zt-caixa>`: Web Component com Shadow DOM, sem dependências, num só ficheiro (`caixa.js`) e em ESM (`caixa.esm.js`).
- Incorporação por `<script data-sessao-url>`, pelo elemento, por iframe (`/caixa/embed`, com `postMessage` de origem verificada) e em React (`@titusone/caixa-react`).
- Sessão de incorporação (`zte_…`) só em memória, renovada sozinha; o token da instância nunca chega ao browser.
- Lista de conversas fiel ao WhatsApp Web: pesquisa de conversas e mensagens, filtros, Arquivadas, fixadas, silenciadas, por ler, rascunhos, «a escrever…».
- Conversa: texto com a formatação do WhatsApp, fotos, vídeo, notas de voz com leitor, documentos, localização, contactos, sondagens, botões, listas e carrossel, citações, reações, editada, apagada, vistos.
- Escrever: emojis, anexos (colar e largar), nota de voz, respostas rápidas, menções, responder, editar, apagar, reencaminhar, fixar, favoritar, agendar.
- Caixa partilhada: atribuir, estado (aberta, pendente, resolvida), notas internas, autoria por agente, «está a ver».
- Tempo real por SSE com retoma pelo último evento, batimento, reconciliação (`410`), bilhete e recurso por sondagem.
- 7 idiomas (pt-PT, pt-BR, en, es, fr, it, de), tema claro e escuro, personalização por atributos e variáveis CSS.
- Acessibilidade (teclado completo, ARIA, foco, contraste AA) e telemóvel a 390 px.
- Modo de demonstração com dados fictícios (`demo`).
