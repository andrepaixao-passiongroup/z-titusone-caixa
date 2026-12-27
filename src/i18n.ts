/**
 * Os 7 idiomas da caixa: pt-PT (por omissão), pt-BR, en, es, fr, it, de.
 * Escolha: atributo `lang` › idioma do browser › pt-PT. Mensagens com um subconjunto de ICU MessageFormat:
 * `{nome}` e `{n, plural, one {# mensagem} other {# mensagens}}`. O site pode substituir qualquer texto (`strings`).
 * As palavras seguem as do próprio WhatsApp em cada língua; as traduções finais passam por quem fala a língua.
 */

const pt = {
  fixar24h: "24 horas", fixar7d: "7 dias", fixar30d: "30 dias", denunciar: "Denunciar", confirmarDenunciar: "Denunciar {nome}? As mensagens mais recentes são enviadas ao WhatsApp.", bloquearTambem: "Bloquear também", denunciado: "Contacto denunciado", 
  conversas: "Conversas", novaConversa: "Nova conversa", menu: "Menu", pesquisar: "Pesquisar", pesquisarOuComecar: "Pesquisar ou começar uma nova conversa",
  todas: "Todas", naoLidasFiltro: "Não lidas", favoritas: "Favoritas", grupos: "Grupos", minhas: "Minhas", semAtribuicao: "Sem atribuição",
  pendentes: "Pendentes", resolvidas: "Resolvidas", arquivadas: "Arquivadas", voltar: "Voltar", fechar: "Fechar", ontem: "Ontem", hoje: "Hoje",
  rascunho: "Rascunho:", aEscrever: "a escrever…", aGravar: "a gravar áudio…", online: "online",
  vistoHoje: "visto por último hoje às {hora}", vistoOntem: "visto por último ontem às {hora}", vistoEm: "visto por último a {data}",
  nPorLer: "{n, plural, one {# mensagem por ler} other {# mensagens por ler}}", fixada: "fixada", silenciada: "silenciada",
  foto: "Foto", video: "Vídeo", gif: "GIF", audio: "Áudio", notaVoz: "Nota de voz", documento: "Documento", autocolante: "Autocolante",
  localizacao: "Localização", contacto: "Contacto", sondagem: "Sondagem", evento: "Evento", chamada: "Chamada", verUmaVez: "Ver uma vez",
  abraNoTelemovel: "Abra no telemóvel", mensagemApagada: "Esta mensagem foi apagada", apagouMensagem: "Apagou esta mensagem", editada: "Editada",
  pendente: "A enviar", enviada: "Enviada", entregue: "Entregue", lida: "Lida", ouvida: "Ouvida", naoSaiu: "Não saiu", agendada: "Agendada",
  tentarOutraVez: "Tentar outra vez", naoFoiPossivelEnviar: "Não foi possível enviar", apagar: "Apagar", cancelar: "Cancelar", ok: "OK", guardar: "Guardar",
  arquivar: "Arquivar conversa", desarquivar: "Desarquivar conversa", silenciar: "Silenciar notificações", desativarSilencio: "Reativar notificações",
  oitoHoras: "8 horas", umaSemana: "1 semana", sempre: "Sempre", fixarConversa: "Fixar conversa", desafixarConversa: "Desafixar conversa",
  maxFixadas: "Só pode fixar até 3 conversas", marcarNaoLida: "Marcar como não lida", marcarLida: "Marcar como lida",
  adicionarFavoritos: "Adicionar aos favoritos", removerFavoritos: "Remover dos favoritos", atribuirA: "Atribuir a…", etiquetar: "Etiquetar",
  limparConversa: "Limpar conversa", apagarConversa: "Apagar conversa", bloquear: "Bloquear", desbloquear: "Desbloquear",
  confirmarLimpar: "Limpar esta conversa? As mensagens deixam de aparecer aqui.", confirmarApagarConversa: "Apagar esta conversa?",
  confirmarBloquear: "Bloquear {nome}? Deixa de receber mensagens e chamadas deste contacto.",
  dadosContacto: "Dados do contacto", dadosGrupo: "Dados do grupo", pesquisarNaConversa: "Pesquisar mensagens", selecionarMensagens: "Selecionar mensagens",
  fecharConversa: "Fechar conversa", atribuir: "Atribuir", atribuidaA: "Atribuída a", ninguem: "Ninguém", atribuirAMim: "Atribuir a mim", estado: "Estado",
  aberta: "Aberta", pendenteEstado: "Pendente", resolvida: "Resolvida", adiada: "Adiada", adiarAte: "Adiar até…",
  aVer: "{nome} está a ver", aEscreverAgente: "{nome} está a escrever…", nFixadas: "{n, plural, one {# mensagem fixada} other {# mensagens fixadas}}",
  dadosMensagem: "Dados da mensagem", responder: "Responder", reagir: "Reagir", reencaminhar: "Reencaminhar", fixar: "Fixar", desafixar: "Desafixar",
  favoritar: "Favoritar", desfavoritar: "Remover dos favoritos", copiar: "Copiar", editar: "Editar", selecionar: "Selecionar", descarregar: "Descarregar",
  copiado: "Copiado", apagarMensagem: "Apagar a mensagem?", apagarMensagens: "{n, plural, one {Apagar a mensagem?} other {Apagar # mensagens?}}",
  apagarParaTodos: "Apagar para todos", apagarParaMim: "Apagar para mim", aEditar: "A editar mensagem",
  nSelecionadas: "{n, plural, one {# selecionada} other {# selecionadas}}", reacoes: "Reações", tocarParaRemover: "Clique para remover",
  reencaminharPara: "Reencaminhar mensagem para", maxReencaminhar: "Pode reencaminhar para 5 conversas no máximo", recentes: "Conversas recentes",
  escreva: "Escreva uma mensagem", notaInternaPh: "Escreva uma nota que só a equipa vê", enviar: "Enviar", anexar: "Anexar", emojis: "Emojis",
  gravarVoz: "Gravar nota de voz", pararGravacao: "Parar e enviar", pausar: "Pausar", continuar: "Continuar", descartar: "Descartar",
  fotosVideos: "Fotos e vídeos", camara: "Câmara", notaInterna: "Nota interna", soEquipa: "Só a equipa vê", legenda: "Adicione uma legenda",
  adicionar: "Adicionar", largarAqui: "Largue os ficheiros aqui", optedOut: "Este contacto pediu para não receber mensagens",
  limiteNovos: "Atingiu o limite de novos contactos por hoje", depressa: "Está a enviar depressa demais. Pode enviar outra vez às {hora}.",
  semPermissao: "Esta sessão só pode ler as conversas", bloqueado: "Bloqueou este contacto. Desbloqueie para enviar mensagens.",
  respostasRapidas: "Respostas rápidas", semResultados: "Sem resultados", microfoneRecusado: "O browser não deu acesso ao microfone",
  agendar: "Agendar envio", agendadaPara: "Agendada para {data}", dataHora: "Data e hora",
  perguntaSondagem: "Pergunta", opcao: "Opção {n}", variasRespostas: "Permitir várias respostas", criarSondagem: "Criar sondagem",
  nome: "Nome", numero: "Número", enviarContacto: "Enviar contacto", velocidade: "Velocidade",
  mediaLigacoesDocs: "Media, ligações e documentos", mensagensFavoritas: "Mensagens favoritas", etiquetas: "Etiquetas", notasInternas: "Notas internas",
  semNotas: "Ainda não há notas", participantes: "{n, plural, one {# participante} other {# participantes}}", admin: "Admin", recado: "Recado",
  empresa: "Conta comercial", notaContacto: "Nota do contacto", media: "Media", ligacoes: "Ligações", documentos: "Documentos", audios: "Áudio",
  sondagens: "Sondagens", fotos: "Fotos", videos: "Vídeos", lidaEm: "Lida", entregueEm: "Entregue",
  escreverNumero: "Escrever a um número", numeroPh: "Número com indicativo, ex. 351912345678", abrir: "Abrir",
  naoEstaNoWhatsapp: "Este número não está no WhatsApp", contactos: "Contactos", aConfirmar: "A confirmar…",
  avisoPrimeiro: "Os primeiros contactos têm um limite diário, para proteger o número.",
  definicoes: "Definições", tema: "Tema", claro: "Claro", escuro: "Escuro", doSistema: "Do sistema", idioma: "Idioma", notificacoes: "Notificações",
  notifAmbiente: "Notificações no ambiente de trabalho", som: "Som", preverTexto: "Mostrar o texto na notificação", soAtribuidas: "Só das conversas atribuídas a mim",
  conversasDef: "Conversas", enterEnvia: "Enter envia a mensagem", duploClique: "Duplo clique numa mensagem reage com ❤️",
  enviarAEscrever: "Mostrar «a escrever…» ao contacto", atalhos: "Atalhos de teclado", tamanhoLetra: "Tamanho da letra", pequena: "Pequena", normal: "Normal", grande: "Grande",
  terminarSessao: "Terminar sessão da caixa", marcarTodasLidas: "Marcar todas como lidas", selecionarConversas: "Selecionar conversas",
  semLigacaoPc: "Computador sem ligação. A tentar outra vez…", telemovelSemLigacao: "O telemóvel do número está sem ligação. As mensagens saem quando voltar.",
  aLigar: "A ligar…", sessaoTerminou: "A sessão terminou", entrarOutraVez: "Entrar outra vez", semConversas: "Ainda não há conversas",
  boasVindasTitulo: "Caixa de conversas", boasVindas: "Escolha uma conversa para começar. As mensagens saem do número ligado e chegam aqui em tempo real.",
  poweredBy: "com Z·TitusOne", demo: "Demonstração com dados fictícios", mensagensPesquisa: "Mensagens", conversasPesquisa: "Conversas",
  irParaFim: "Ir para a mensagem mais recente", votos: "{n, plural, one {# voto} other {# votos}}", verVotos: "Ver votos", abrirMapa: "Abrir no mapa",
  mensagem: "Mensagem", verOpcoes: "Ver opções", voce: "Você", paginas: "{n, plural, one {# página} other {# páginas}}",
  erroGenerico: "Algo correu mal. Tente outra vez.", indisponivel: "Esta função não está disponível neste número",
  conversaSeguinte: "Conversa seguinte", conversaAnterior: "Conversa anterior", fecharEsc: "Fechar conversa, menu ou painel",
  marcarLidaNaoLida: "Marcar como lida / não lida", arquivarAtalho: "Arquivar", fixarAtalho: "Fixar", perfil: "Perfil",
  pesquisaAlargada: "Pesquisa alargada", velocidadeVoz: "Velocidade da nota de voz", editarUltima: "Editar a última mensagem (caixa vazia)",
  papel_viewer: "Leitura", papel_agent: "Agente", papel_supervisor: "Supervisor", papel_admin: "Administrador",
  carregarAntigas: "Carregar mensagens mais antigas", sistema: "Mensagem do sistema", chamadaPerdida: "Chamada de voz perdida",
  respondeu: "Respondeu", opcoesLista: "Opções", fotoDe: "Foto de {nome}", duracao: "Duração {d}",
  soTeclado: "Use as setas para percorrer e Enter para abrir", novaMensagemDe: "Nova mensagem de {nome}: {texto}",
  conversaComNome: "{nome}, {estado}", porLerCurto: "{n, plural, one {# por ler} other {# por ler}}",
  nenhumaConversaSelecionada: "Nenhuma conversa aberta", grupo: "Grupo", vocePrefixo: "Você:", enviarPara: "Enviar para {nome}",
};

export type Chave = keyof typeof pt;
type Dic = Record<Chave, string>;

const ptBR: Partial<Dic> = {
  ...pt,
  pesquisarOuComecar: "Pesquisar ou começar uma nova conversa", rascunho: "Rascunho:", aEscrever: "digitando…", aGravar: "gravando áudio…",
  vistoHoje: "visto por último hoje às {hora}", vistoEm: "visto por último em {data}", nPorLer: "{n, plural, one {# mensagem não lida} other {# mensagens não lidas}}",
  autocolante: "Figurinha", contacto: "Contato", abraNoTelemovel: "Abra no celular", apagouMensagem: "Você apagou esta mensagem",
  reencaminhar: "Encaminhar", reencaminharPara: "Encaminhar mensagem para", maxReencaminhar: "Você pode encaminhar para no máximo 5 conversas",
  escreva: "Digite uma mensagem", notaInternaPh: "Digite uma nota que só a equipe vê", soEquipa: "Só a equipe vê",
  optedOut: "Este contato pediu para não receber mensagens", limiteNovos: "Você atingiu o limite de novos contatos por hoje",
  depressa: "Você está enviando rápido demais. Pode enviar de novo às {hora}.", bloqueado: "Você bloqueou este contato. Desbloqueie para enviar mensagens.",
  confirmarBloquear: "Bloquear {nome}? Você não vai receber mensagens nem ligações deste contato.",
  dadosContacto: "Dados do contato", contactos: "Contatos", enviarContacto: "Enviar contato", notaContacto: "Nota do contato",
  telemovelSemLigacao: "O celular do número está sem conexão. As mensagens saem quando voltar.", semLigacaoPc: "Computador sem conexão. Tentando de novo…",
  aLigar: "Conectando…", entrarOutraVez: "Entrar de novo", tentarOutraVez: "Tentar de novo", camara: "Câmera", terminarSessao: "Sair da caixa",
  chamadaPerdida: "Ligação de voz perdida", chamada: "Ligação", microfoneRecusado: "O navegador não deu acesso ao microfone",
  largarAqui: "Solte os arquivos aqui", legenda: "Adicione uma legenda", notifAmbiente: "Notificações na área de trabalho",
  enviarAEscrever: "Mostrar «digitando…» ao contato", erroGenerico: "Algo deu errado. Tente de novo.", avisoPrimeiro: "Os primeiros contatos têm um limite diário, para proteger o número.",
  aEscreverAgente: "{nome} está digitando…", fecharEsc: "Fechar conversa, menu ou painel", editarUltima: "Editar a última mensagem (caixa vazia)",
  boasVindas: "Escolha uma conversa para começar. As mensagens saem do número conectado e chegam aqui em tempo real.",
  denunciado: "Contato denunciado", ligacoes: "Links", documento: "Documento", poweredBy: "com Z·TitusOne", demo: "Demonstração com dados fictícios",
} as Partial<Dic>;

const en: Dic = {
  fixar24h: "24 hours", fixar7d: "7 days", fixar30d: "30 days", denunciar: "Report", confirmarDenunciar: "Report {nome}? The most recent messages will be forwarded to WhatsApp.", bloquearTambem: "Also block", denunciado: "Contact reported", 
  conversas: "Chats", novaConversa: "New chat", menu: "Menu", pesquisar: "Search", pesquisarOuComecar: "Search or start a new chat",
  todas: "All", naoLidasFiltro: "Unread", favoritas: "Favourites", grupos: "Groups", minhas: "Mine", semAtribuicao: "Unassigned",
  pendentes: "Pending", resolvidas: "Resolved", arquivadas: "Archived", voltar: "Back", fechar: "Close", ontem: "Yesterday", hoje: "Today",
  rascunho: "Draft:", aEscrever: "typing…", aGravar: "recording audio…", online: "online",
  vistoHoje: "last seen today at {hora}", vistoOntem: "last seen yesterday at {hora}", vistoEm: "last seen {data}",
  nPorLer: "{n, plural, one {# unread message} other {# unread messages}}", fixada: "pinned", silenciada: "muted",
  foto: "Photo", video: "Video", gif: "GIF", audio: "Audio", notaVoz: "Voice message", documento: "Document", autocolante: "Sticker",
  localizacao: "Location", contacto: "Contact", sondagem: "Poll", evento: "Event", chamada: "Call", verUmaVez: "View once",
  abraNoTelemovel: "Open on your phone", mensagemApagada: "This message was deleted", apagouMensagem: "You deleted this message", editada: "Edited",
  pendente: "Sending", enviada: "Sent", entregue: "Delivered", lida: "Read", ouvida: "Played", naoSaiu: "Not sent", agendada: "Scheduled",
  tentarOutraVez: "Try again", naoFoiPossivelEnviar: "Couldn't send", apagar: "Delete", cancelar: "Cancel", ok: "OK", guardar: "Save",
  arquivar: "Archive chat", desarquivar: "Unarchive chat", silenciar: "Mute notifications", desativarSilencio: "Unmute notifications",
  oitoHoras: "8 hours", umaSemana: "1 week", sempre: "Always", fixarConversa: "Pin chat", desafixarConversa: "Unpin chat",
  maxFixadas: "You can only pin up to 3 chats", marcarNaoLida: "Mark as unread", marcarLida: "Mark as read",
  adicionarFavoritos: "Add to favourites", removerFavoritos: "Remove from favourites", atribuirA: "Assign to…", etiquetar: "Label chat",
  limparConversa: "Clear chat", apagarConversa: "Delete chat", bloquear: "Block", desbloquear: "Unblock",
  confirmarLimpar: "Clear this chat? Messages will no longer show here.", confirmarApagarConversa: "Delete this chat?",
  confirmarBloquear: "Block {nome}? You will no longer receive messages or calls from this contact.",
  dadosContacto: "Contact info", dadosGrupo: "Group info", pesquisarNaConversa: "Search messages", selecionarMensagens: "Select messages",
  fecharConversa: "Close chat", atribuir: "Assign", atribuidaA: "Assigned to", ninguem: "Nobody", atribuirAMim: "Assign to me", estado: "Status",
  aberta: "Open", pendenteEstado: "Pending", resolvida: "Resolved", adiada: "Snoozed", adiarAte: "Snooze until…",
  aVer: "{nome} is viewing", aEscreverAgente: "{nome} is typing…", nFixadas: "{n, plural, one {# pinned message} other {# pinned messages}}",
  dadosMensagem: "Message info", responder: "Reply", reagir: "React", reencaminhar: "Forward", fixar: "Pin", desafixar: "Unpin",
  favoritar: "Star", desfavoritar: "Unstar", copiar: "Copy", editar: "Edit", selecionar: "Select", descarregar: "Download",
  copiado: "Copied", apagarMensagem: "Delete message?", apagarMensagens: "{n, plural, one {Delete message?} other {Delete # messages?}}",
  apagarParaTodos: "Delete for everyone", apagarParaMim: "Delete for me", aEditar: "Editing message",
  nSelecionadas: "{n, plural, one {# selected} other {# selected}}", reacoes: "Reactions", tocarParaRemover: "Click to remove",
  reencaminharPara: "Forward message to", maxReencaminhar: "You can forward to up to 5 chats", recentes: "Recent chats",
  escreva: "Type a message", notaInternaPh: "Type a note only your team can see", enviar: "Send", anexar: "Attach", emojis: "Emoji",
  gravarVoz: "Record voice message", pararGravacao: "Stop and send", pausar: "Pause", continuar: "Resume", descartar: "Discard",
  fotosVideos: "Photos & videos", camara: "Camera", notaInterna: "Internal note", soEquipa: "Only your team sees this", legenda: "Add a caption",
  adicionar: "Add", largarAqui: "Drop files here", optedOut: "This contact asked not to receive messages",
  limiteNovos: "You've reached today's limit of new contacts", depressa: "You're sending too fast. You can send again at {hora}.",
  semPermissao: "This session can only read chats", bloqueado: "You blocked this contact. Unblock to send messages.",
  respostasRapidas: "Quick replies", semResultados: "No results", microfoneRecusado: "The browser didn't allow microphone access",
  agendar: "Schedule message", agendadaPara: "Scheduled for {data}", dataHora: "Date and time",
  perguntaSondagem: "Question", opcao: "Option {n}", variasRespostas: "Allow multiple answers", criarSondagem: "Create poll",
  nome: "Name", numero: "Number", enviarContacto: "Send contact", velocidade: "Speed",
  mediaLigacoesDocs: "Media, links and docs", mensagensFavoritas: "Starred messages", etiquetas: "Labels", notasInternas: "Internal notes",
  semNotas: "No notes yet", participantes: "{n, plural, one {# member} other {# members}}", admin: "Admin", recado: "About",
  empresa: "Business account", notaContacto: "Contact note", media: "Media", ligacoes: "Links", documentos: "Docs", audios: "Audio",
  sondagens: "Polls", fotos: "Photos", videos: "Videos", lidaEm: "Read", entregueEm: "Delivered",
  escreverNumero: "Message a phone number", numeroPh: "Number with country code, e.g. 351912345678", abrir: "Open",
  naoEstaNoWhatsapp: "This number isn't on WhatsApp", contactos: "Contacts", aConfirmar: "Checking…",
  avisoPrimeiro: "First contacts have a daily limit, to protect the number.",
  definicoes: "Settings", tema: "Theme", claro: "Light", escuro: "Dark", doSistema: "System default", idioma: "Language", notificacoes: "Notifications",
  notifAmbiente: "Desktop notifications", som: "Sound", preverTexto: "Show message preview", soAtribuidas: "Only chats assigned to me",
  conversasDef: "Chats", enterEnvia: "Enter is send", duploClique: "Double-click a message to react with ❤️",
  enviarAEscrever: "Show “typing…” to the contact", atalhos: "Keyboard shortcuts", tamanhoLetra: "Font size", pequena: "Small", normal: "Normal", grande: "Large",
  terminarSessao: "Log out of the inbox", marcarTodasLidas: "Mark all as read", selecionarConversas: "Select chats",
  semLigacaoPc: "Computer not connected. Trying again…", telemovelSemLigacao: "The number's phone is offline. Messages will go out when it's back.",
  aLigar: "Connecting…", sessaoTerminou: "Your session ended", entrarOutraVez: "Sign in again", semConversas: "No chats yet",
  boasVindasTitulo: "Shared inbox", boasVindas: "Pick a chat to get started. Messages go out from the connected number and arrive here in real time.",
  poweredBy: "with Z·TitusOne", demo: "Demo with made-up data", mensagensPesquisa: "Messages", conversasPesquisa: "Chats",
  irParaFim: "Go to the latest message", votos: "{n, plural, one {# vote} other {# votes}}", verVotos: "View votes", abrirMapa: "Open in maps",
  mensagem: "Message", verOpcoes: "View options", voce: "You", paginas: "{n, plural, one {# page} other {# pages}}",
  erroGenerico: "Something went wrong. Please try again.", indisponivel: "This feature isn't available on this number",
  conversaSeguinte: "Next chat", conversaAnterior: "Previous chat", fecharEsc: "Close chat, menu or panel",
  marcarLidaNaoLida: "Mark as read / unread", arquivarAtalho: "Archive", fixarAtalho: "Pin", perfil: "Profile",
  pesquisaAlargada: "Extended search", velocidadeVoz: "Voice message speed", editarUltima: "Edit last message (empty box)",
  papel_viewer: "Viewer", papel_agent: "Agent", papel_supervisor: "Supervisor", papel_admin: "Admin",
  carregarAntigas: "Load older messages", sistema: "System message", chamadaPerdida: "Missed voice call",
  respondeu: "Replied", opcoesLista: "Options", fotoDe: "Photo from {nome}", duracao: "Duration {d}",
  soTeclado: "Use the arrow keys to move and Enter to open", novaMensagemDe: "New message from {nome}: {texto}",
  conversaComNome: "{nome}, {estado}", porLerCurto: "{n, plural, one {# unread} other {# unread}}",
  nenhumaConversaSelecionada: "No chat open", grupo: "Group", vocePrefixo: "You:", enviarPara: "Send to {nome}",
};

const es: Dic = {
  ...en,
  fixar24h: "24 horas", fixar7d: "7 días", fixar30d: "30 días", denunciar: "Reportar", confirmarDenunciar: "¿Reportar a {nome}? Los mensajes más recientes se enviarán a WhatsApp.", bloquearTambem: "Bloquear también", denunciado: "Contacto reportado", 
  conversas: "Chats", novaConversa: "Nuevo chat", pesquisar: "Buscar", pesquisarOuComecar: "Buscar o empezar un chat nuevo",
  todas: "Todos", naoLidasFiltro: "No leídos", favoritas: "Favoritos", grupos: "Grupos", minhas: "Míos", semAtribuicao: "Sin asignar",
  pendentes: "Pendientes", resolvidas: "Resueltos", arquivadas: "Archivados", voltar: "Volver", fechar: "Cerrar", ontem: "Ayer", hoje: "Hoy",
  rascunho: "Borrador:", aEscrever: "escribiendo…", aGravar: "grabando audio…", online: "en línea",
  vistoHoje: "últ. vez hoy a las {hora}", vistoOntem: "últ. vez ayer a las {hora}", vistoEm: "últ. vez el {data}",
  nPorLer: "{n, plural, one {# mensaje no leído} other {# mensajes no leídos}}", fixada: "fijado", silenciada: "silenciado",
  foto: "Foto", video: "Video", audio: "Audio", notaVoz: "Mensaje de voz", documento: "Documento", autocolante: "Sticker",
  localizacao: "Ubicación", contacto: "Contacto", sondagem: "Encuesta", evento: "Evento", chamada: "Llamada", verUmaVez: "Ver una vez",
  abraNoTelemovel: "Ábrelo en el teléfono", mensagemApagada: "Se eliminó este mensaje", apagouMensagem: "Eliminaste este mensaje", editada: "Editado",
  pendente: "Enviando", enviada: "Enviado", entregue: "Entregado", lida: "Leído", ouvida: "Reproducido", naoSaiu: "No se envió", agendada: "Programado",
  tentarOutraVez: "Reintentar", naoFoiPossivelEnviar: "No se pudo enviar", apagar: "Eliminar", cancelar: "Cancelar", guardar: "Guardar",
  arquivar: "Archivar chat", desarquivar: "Desarchivar chat", silenciar: "Silenciar notificaciones", desativarSilencio: "Activar notificaciones",
  oitoHoras: "8 horas", umaSemana: "1 semana", sempre: "Siempre", fixarConversa: "Fijar chat", desafixarConversa: "Dejar de fijar",
  maxFixadas: "Solo puedes fijar hasta 3 chats", marcarNaoLida: "Marcar como no leído", marcarLida: "Marcar como leído",
  adicionarFavoritos: "Añadir a favoritos", removerFavoritos: "Quitar de favoritos", atribuirA: "Asignar a…", etiquetar: "Etiquetar chat",
  limparConversa: "Vaciar chat", apagarConversa: "Eliminar chat", bloquear: "Bloquear", desbloquear: "Desbloquear",
  confirmarLimpar: "¿Vaciar este chat? Los mensajes dejarán de verse aquí.", confirmarApagarConversa: "¿Eliminar este chat?",
  confirmarBloquear: "¿Bloquear a {nome}? Dejarás de recibir mensajes y llamadas de este contacto.",
  dadosContacto: "Info. del contacto", dadosGrupo: "Info. del grupo", pesquisarNaConversa: "Buscar mensajes", selecionarMensagens: "Seleccionar mensajes",
  fecharConversa: "Cerrar chat", atribuir: "Asignar", atribuidaA: "Asignado a", ninguem: "Nadie", atribuirAMim: "Asignarme", estado: "Estado",
  aberta: "Abierta", pendenteEstado: "Pendiente", resolvida: "Resuelta", adiada: "Pospuesta", adiarAte: "Posponer hasta…",
  aVer: "{nome} está viendo", aEscreverAgente: "{nome} está escribiendo…", nFixadas: "{n, plural, one {# mensaje fijado} other {# mensajes fijados}}",
  dadosMensagem: "Info. del mensaje", responder: "Responder", reagir: "Reaccionar", reencaminhar: "Reenviar", fixar: "Fijar", desafixar: "Dejar de fijar",
  favoritar: "Destacar", desfavoritar: "No destacar", copiar: "Copiar", editar: "Editar", selecionar: "Seleccionar", descarregar: "Descargar",
  copiado: "Copiado", apagarMensagem: "¿Eliminar mensaje?", apagarMensagens: "{n, plural, one {¿Eliminar mensaje?} other {¿Eliminar # mensajes?}}",
  apagarParaTodos: "Eliminar para todos", apagarParaMim: "Eliminar para mí", aEditar: "Editando mensaje",
  nSelecionadas: "{n, plural, one {# seleccionado} other {# seleccionados}}", reacoes: "Reacciones", tocarParaRemover: "Haz clic para quitar",
  reencaminharPara: "Reenviar mensaje a", maxReencaminhar: "Puedes reenviar a 5 chats como máximo", recentes: "Chats recientes",
  escreva: "Escribe un mensaje", notaInternaPh: "Escribe una nota que solo ve el equipo", enviar: "Enviar", anexar: "Adjuntar", emojis: "Emojis",
  gravarVoz: "Grabar mensaje de voz", pararGravacao: "Detener y enviar", pausar: "Pausar", continuar: "Continuar", descartar: "Descartar",
  fotosVideos: "Fotos y videos", camara: "Cámara", notaInterna: "Nota interna", soEquipa: "Solo lo ve el equipo", legenda: "Añade un comentario",
  adicionar: "Añadir", largarAqui: "Suelta los archivos aquí", optedOut: "Este contacto pidió no recibir mensajes",
  limiteNovos: "Alcanzaste el límite de contactos nuevos por hoy", depressa: "Estás enviando demasiado rápido. Podrás enviar de nuevo a las {hora}.",
  semPermissao: "Esta sesión solo puede leer chats", bloqueado: "Bloqueaste este contacto. Desbloquéalo para enviar mensajes.",
  respostasRapidas: "Respuestas rápidas", semResultados: "Sin resultados", microfoneRecusado: "El navegador no permitió el micrófono",
  agendar: "Programar mensaje", agendadaPara: "Programado para el {data}", dataHora: "Fecha y hora",
  perguntaSondagem: "Pregunta", opcao: "Opción {n}", variasRespostas: "Permitir varias respuestas", criarSondagem: "Crear encuesta",
  nome: "Nombre", numero: "Número", enviarContacto: "Enviar contacto", velocidade: "Velocidad",
  mediaLigacoesDocs: "Archivos, enlaces y documentos", mensagensFavoritas: "Mensajes destacados", etiquetas: "Etiquetas", notasInternas: "Notas internas",
  semNotas: "Todavía no hay notas", participantes: "{n, plural, one {# participante} other {# participantes}}", admin: "Admin", recado: "Info.",
  empresa: "Cuenta de empresa", notaContacto: "Nota del contacto", media: "Archivos", ligacoes: "Enlaces", documentos: "Documentos", audios: "Audio",
  sondagens: "Encuestas", fotos: "Fotos", videos: "Videos", lidaEm: "Leído", entregueEm: "Entregado",
  escreverNumero: "Escribir a un número", numeroPh: "Número con prefijo, p. ej. 34612345678", abrir: "Abrir",
  naoEstaNoWhatsapp: "Este número no está en WhatsApp", contactos: "Contactos", aConfirmar: "Comprobando…",
  avisoPrimeiro: "Los primeros contactos tienen un límite diario, para proteger el número.",
  definicoes: "Ajustes", tema: "Tema", claro: "Claro", escuro: "Oscuro", doSistema: "Predeterminado del sistema", idioma: "Idioma", notificacoes: "Notificaciones",
  notifAmbiente: "Notificaciones de escritorio", som: "Sonido", preverTexto: "Mostrar vista previa", soAtribuidas: "Solo chats asignados a mí",
  conversasDef: "Chats", enterEnvia: "Enter para enviar", duploClique: "Doble clic en un mensaje para reaccionar con ❤️",
  enviarAEscrever: "Mostrar «escribiendo…» al contacto", atalhos: "Atajos del teclado", tamanhoLetra: "Tamaño de letra", pequena: "Pequeño", normal: "Normal", grande: "Grande",
  terminarSessao: "Cerrar sesión de la bandeja", marcarTodasLidas: "Marcar todos como leídos", selecionarConversas: "Seleccionar chats",
  semLigacaoPc: "Computadora sin conexión. Reintentando…", telemovelSemLigacao: "El teléfono del número no tiene conexión. Los mensajes saldrán cuando vuelva.",
  aLigar: "Conectando…", sessaoTerminou: "La sesión terminó", entrarOutraVez: "Volver a entrar", semConversas: "Todavía no hay chats",
  boasVindasTitulo: "Bandeja de chats", boasVindas: "Elige un chat para empezar. Los mensajes salen del número conectado y llegan aquí en tiempo real.",
  poweredBy: "con Z·TitusOne", demo: "Demostración con datos ficticios", mensagensPesquisa: "Mensajes", conversasPesquisa: "Chats",
  irParaFim: "Ir al mensaje más reciente", votos: "{n, plural, one {# voto} other {# votos}}", verVotos: "Ver votos", abrirMapa: "Abrir en el mapa",
  mensagem: "Mensaje", verOpcoes: "Ver opciones", voce: "Tú", paginas: "{n, plural, one {# página} other {# páginas}}",
  erroGenerico: "Algo salió mal. Inténtalo de nuevo.", indisponivel: "Esta función no está disponible en este número",
  conversaSeguinte: "Chat siguiente", conversaAnterior: "Chat anterior", fecharEsc: "Cerrar chat, menú o panel",
  marcarLidaNaoLida: "Marcar como leído / no leído", arquivarAtalho: "Archivar", fixarAtalho: "Fijar", perfil: "Perfil",
  pesquisaAlargada: "Búsqueda ampliada", velocidadeVoz: "Velocidad del mensaje de voz", editarUltima: "Editar el último mensaje (cuadro vacío)",
  papel_viewer: "Lectura", papel_agent: "Agente", papel_supervisor: "Supervisor", papel_admin: "Administrador",
  carregarAntigas: "Cargar mensajes anteriores", sistema: "Mensaje del sistema", chamadaPerdida: "Llamada de voz perdida",
  respondeu: "Respondió", opcoesLista: "Opciones", fotoDe: "Foto de {nome}", duracao: "Duración {d}",
  soTeclado: "Usa las flechas para moverte y Enter para abrir", novaMensagemDe: "Mensaje nuevo de {nome}: {texto}",
  porLerCurto: "{n, plural, one {# sin leer} other {# sin leer}}", nenhumaConversaSelecionada: "Ningún chat abierto", grupo: "Grupo", vocePrefixo: "Tú:", enviarPara: "Enviar a {nome}",
};

const fr: Dic = {
  ...en,
  fixar24h: "24 heures", fixar7d: "7 jours", fixar30d: "30 jours", denunciar: "Signaler", confirmarDenunciar: "Signaler {nome} ? Les messages les plus récents seront transférés à WhatsApp.", bloquearTambem: "Bloquer aussi", denunciado: "Contact signalé", 
  conversas: "Discussions", novaConversa: "Nouvelle discussion", pesquisar: "Rechercher", pesquisarOuComecar: "Rechercher ou démarrer une discussion",
  todas: "Toutes", naoLidasFiltro: "Non lues", favoritas: "Favoris", grupos: "Groupes", minhas: "Les miennes", semAtribuicao: "Non attribuées",
  pendentes: "En attente", resolvidas: "Résolues", arquivadas: "Archivées", voltar: "Retour", fechar: "Fermer", ontem: "Hier", hoje: "Aujourd’hui",
  rascunho: "Brouillon :", aEscrever: "écrit…", aGravar: "enregistre un audio…", online: "en ligne",
  vistoHoje: "vu aujourd’hui à {hora}", vistoOntem: "vu hier à {hora}", vistoEm: "vu le {data}",
  nPorLer: "{n, plural, one {# message non lu} other {# messages non lus}}", fixada: "épinglée", silenciada: "en sourdine",
  foto: "Photo", video: "Vidéo", audio: "Audio", notaVoz: "Message vocal", documento: "Document", autocolante: "Sticker",
  localizacao: "Position", contacto: "Contact", sondagem: "Sondage", evento: "Évènement", chamada: "Appel", verUmaVez: "Vue unique",
  abraNoTelemovel: "Ouvrez sur votre téléphone", mensagemApagada: "Ce message a été supprimé", apagouMensagem: "Vous avez supprimé ce message", editada: "Modifié",
  pendente: "Envoi", enviada: "Envoyé", entregue: "Distribué", lida: "Lu", ouvida: "Écouté", naoSaiu: "Non envoyé", agendada: "Programmé",
  tentarOutraVez: "Réessayer", naoFoiPossivelEnviar: "Envoi impossible", apagar: "Supprimer", cancelar: "Annuler", guardar: "Enregistrer",
  arquivar: "Archiver la discussion", desarquivar: "Désarchiver la discussion", silenciar: "Mettre en sourdine", desativarSilencio: "Réactiver les notifications",
  oitoHoras: "8 heures", umaSemana: "1 semaine", sempre: "Toujours", fixarConversa: "Épingler la discussion", desafixarConversa: "Désépingler la discussion",
  maxFixadas: "Vous ne pouvez épingler que 3 discussions", marcarNaoLida: "Marquer comme non lue", marcarLida: "Marquer comme lue",
  adicionarFavoritos: "Ajouter aux favoris", removerFavoritos: "Retirer des favoris", atribuirA: "Attribuer à…", etiquetar: "Étiqueter",
  limparConversa: "Effacer la discussion", apagarConversa: "Supprimer la discussion", bloquear: "Bloquer", desbloquear: "Débloquer",
  confirmarLimpar: "Effacer cette discussion ? Les messages ne s’afficheront plus ici.", confirmarApagarConversa: "Supprimer cette discussion ?",
  confirmarBloquear: "Bloquer {nome} ? Vous ne recevrez plus ses messages ni ses appels.",
  dadosContacto: "Infos du contact", dadosGrupo: "Infos du groupe", pesquisarNaConversa: "Rechercher des messages", selecionarMensagens: "Sélectionner des messages",
  fecharConversa: "Fermer la discussion", atribuir: "Attribuer", atribuidaA: "Attribuée à", ninguem: "Personne", atribuirAMim: "Me l’attribuer", estado: "Statut",
  aberta: "Ouverte", pendenteEstado: "En attente", resolvida: "Résolue", adiada: "Reportée", adiarAte: "Reporter jusqu’à…",
  aVer: "{nome} consulte", aEscreverAgente: "{nome} écrit…", nFixadas: "{n, plural, one {# message épinglé} other {# messages épinglés}}",
  dadosMensagem: "Infos du message", responder: "Répondre", reagir: "Réagir", reencaminhar: "Transférer", fixar: "Épingler", desafixar: "Désépingler",
  favoritar: "Important", desfavoritar: "Retirer des importants", copiar: "Copier", editar: "Modifier", selecionar: "Sélectionner", descarregar: "Télécharger",
  copiado: "Copié", apagarMensagem: "Supprimer le message ?", apagarMensagens: "{n, plural, one {Supprimer le message ?} other {Supprimer # messages ?}}",
  apagarParaTodos: "Supprimer pour tous", apagarParaMim: "Supprimer pour moi", aEditar: "Modification du message",
  nSelecionadas: "{n, plural, one {# sélectionné} other {# sélectionnés}}", reacoes: "Réactions", tocarParaRemover: "Cliquez pour retirer",
  reencaminharPara: "Transférer le message à", maxReencaminhar: "Vous pouvez transférer à 5 discussions au maximum", recentes: "Discussions récentes",
  escreva: "Tapez un message", notaInternaPh: "Tapez une note visible par l’équipe uniquement", enviar: "Envoyer", anexar: "Joindre", emojis: "Émojis",
  gravarVoz: "Enregistrer un message vocal", pararGravacao: "Arrêter et envoyer", pausar: "Pause", continuar: "Reprendre", descartar: "Supprimer",
  fotosVideos: "Photos et vidéos", camara: "Appareil photo", notaInterna: "Note interne", soEquipa: "Visible par l’équipe uniquement", legenda: "Ajouter une légende",
  adicionar: "Ajouter", largarAqui: "Déposez les fichiers ici", optedOut: "Ce contact a demandé à ne plus recevoir de messages",
  limiteNovos: "Vous avez atteint la limite de nouveaux contacts pour aujourd’hui", depressa: "Vous envoyez trop vite. Vous pourrez renvoyer à {hora}.",
  semPermissao: "Cette session ne peut que lire les discussions", bloqueado: "Vous avez bloqué ce contact. Débloquez-le pour envoyer des messages.",
  respostasRapidas: "Réponses rapides", semResultados: "Aucun résultat", microfoneRecusado: "Le navigateur n’a pas autorisé le micro",
  agendar: "Programmer l’envoi", agendadaPara: "Programmé pour le {data}", dataHora: "Date et heure",
  perguntaSondagem: "Question", opcao: "Option {n}", variasRespostas: "Autoriser plusieurs réponses", criarSondagem: "Créer un sondage",
  nome: "Nom", numero: "Numéro", enviarContacto: "Envoyer le contact", velocidade: "Vitesse",
  mediaLigacoesDocs: "Médias, liens et documents", mensagensFavoritas: "Messages importants", etiquetas: "Étiquettes", notasInternas: "Notes internes",
  semNotas: "Aucune note pour l’instant", participantes: "{n, plural, one {# participant} other {# participants}}", admin: "Admin", recado: "Actu",
  empresa: "Compte professionnel", notaContacto: "Note du contact", media: "Médias", ligacoes: "Liens", documentos: "Documents", audios: "Audio",
  sondagens: "Sondages", fotos: "Photos", videos: "Vidéos", lidaEm: "Lu", entregueEm: "Distribué",
  escreverNumero: "Écrire à un numéro", numeroPh: "Numéro avec indicatif, ex. 33612345678", abrir: "Ouvrir",
  naoEstaNoWhatsapp: "Ce numéro n’est pas sur WhatsApp", contactos: "Contacts", aConfirmar: "Vérification…",
  avisoPrimeiro: "Les premiers contacts ont une limite quotidienne, pour protéger le numéro.",
  definicoes: "Paramètres", tema: "Thème", claro: "Clair", escuro: "Sombre", doSistema: "Système", idioma: "Langue", notificacoes: "Notifications",
  notifAmbiente: "Notifications sur le bureau", som: "Son", preverTexto: "Afficher l’aperçu", soAtribuidas: "Seulement les discussions qui me sont attribuées",
  conversasDef: "Discussions", enterEnvia: "Entrée pour envoyer", duploClique: "Double-clic sur un message pour réagir avec ❤️",
  enviarAEscrever: "Afficher « écrit… » au contact", atalhos: "Raccourcis clavier", tamanhoLetra: "Taille du texte", pequena: "Petite", normal: "Normale", grande: "Grande",
  terminarSessao: "Se déconnecter de la boîte", marcarTodasLidas: "Tout marquer comme lu", selecionarConversas: "Sélectionner des discussions",
  semLigacaoPc: "Ordinateur hors ligne. Nouvelle tentative…", telemovelSemLigacao: "Le téléphone du numéro est hors ligne. Les messages partiront à son retour.",
  aLigar: "Connexion…", sessaoTerminou: "La session a pris fin", entrarOutraVez: "Se reconnecter", semConversas: "Aucune discussion pour l’instant",
  boasVindasTitulo: "Boîte de discussions", boasVindas: "Choisissez une discussion pour commencer. Les messages partent du numéro connecté et arrivent ici en temps réel.",
  poweredBy: "avec Z·TitusOne", demo: "Démonstration avec des données fictives", mensagensPesquisa: "Messages", conversasPesquisa: "Discussions",
  irParaFim: "Aller au dernier message", votos: "{n, plural, one {# vote} other {# votes}}", verVotos: "Voir les votes", abrirMapa: "Ouvrir dans la carte",
  mensagem: "Message", verOpcoes: "Voir les options", voce: "Vous", paginas: "{n, plural, one {# page} other {# pages}}",
  erroGenerico: "Un problème est survenu. Réessayez.", indisponivel: "Cette fonction n’est pas disponible sur ce numéro",
  conversaSeguinte: "Discussion suivante", conversaAnterior: "Discussion précédente", fecharEsc: "Fermer la discussion, le menu ou le panneau",
  marcarLidaNaoLida: "Marquer comme lue / non lue", arquivarAtalho: "Archiver", fixarAtalho: "Épingler", perfil: "Profil",
  pesquisaAlargada: "Recherche étendue", velocidadeVoz: "Vitesse du message vocal", editarUltima: "Modifier le dernier message (zone vide)",
  papel_viewer: "Lecture", papel_agent: "Agent", papel_supervisor: "Superviseur", papel_admin: "Administrateur",
  carregarAntigas: "Charger les messages plus anciens", sistema: "Message système", chamadaPerdida: "Appel vocal manqué",
  respondeu: "A répondu", opcoesLista: "Options", fotoDe: "Photo de {nome}", duracao: "Durée {d}",
  soTeclado: "Utilisez les flèches pour vous déplacer et Entrée pour ouvrir", novaMensagemDe: "Nouveau message de {nome} : {texto}",
  porLerCurto: "{n, plural, one {# non lu} other {# non lus}}", nenhumaConversaSelecionada: "Aucune discussion ouverte", grupo: "Groupe", vocePrefixo: "Vous :", enviarPara: "Envoyer à {nome}",
};

const it: Dic = {
  ...en,
  fixar24h: "24 ore", fixar7d: "7 giorni", fixar30d: "30 giorni", denunciar: "Segnala", confirmarDenunciar: "Segnalare {nome}? I messaggi più recenti verranno inoltrati a WhatsApp.", bloquearTambem: "Blocca anche", denunciado: "Contatto segnalato", 
  conversas: "Chat", novaConversa: "Nuova chat", pesquisar: "Cerca", pesquisarOuComecar: "Cerca o inizia una nuova chat",
  todas: "Tutte", naoLidasFiltro: "Da leggere", favoritas: "Preferiti", grupos: "Gruppi", minhas: "Mie", semAtribuicao: "Non assegnate",
  pendentes: "In attesa", resolvidas: "Risolte", arquivadas: "Archiviate", voltar: "Indietro", fechar: "Chiudi", ontem: "Ieri", hoje: "Oggi",
  rascunho: "Bozza:", aEscrever: "sta scrivendo…", aGravar: "sta registrando…", online: "online",
  vistoHoje: "ultimo accesso oggi alle {hora}", vistoOntem: "ultimo accesso ieri alle {hora}", vistoEm: "ultimo accesso il {data}",
  nPorLer: "{n, plural, one {# messaggio da leggere} other {# messaggi da leggere}}", fixada: "fissata", silenciada: "silenziata",
  foto: "Foto", video: "Video", audio: "Audio", notaVoz: "Messaggio vocale", documento: "Documento", autocolante: "Sticker",
  localizacao: "Posizione", contacto: "Contatto", sondagem: "Sondaggio", evento: "Evento", chamada: "Chiamata", verUmaVez: "Visualizza una volta",
  abraNoTelemovel: "Apri sul telefono", mensagemApagada: "Questo messaggio è stato eliminato", apagouMensagem: "Hai eliminato questo messaggio", editada: "Modificato",
  pendente: "Invio", enviada: "Inviato", entregue: "Consegnato", lida: "Letto", ouvida: "Ascoltato", naoSaiu: "Non inviato", agendada: "Programmato",
  tentarOutraVez: "Riprova", naoFoiPossivelEnviar: "Impossibile inviare", apagar: "Elimina", cancelar: "Annulla", guardar: "Salva",
  arquivar: "Archivia chat", desarquivar: "Estrai dall’archivio", silenciar: "Silenzia notifiche", desativarSilencio: "Riattiva notifiche",
  oitoHoras: "8 ore", umaSemana: "1 settimana", sempre: "Sempre", fixarConversa: "Fissa chat", desafixarConversa: "Sblocca chat",
  maxFixadas: "Puoi fissare al massimo 3 chat", marcarNaoLida: "Segna come da leggere", marcarLida: "Segna come letta",
  adicionarFavoritos: "Aggiungi ai preferiti", removerFavoritos: "Rimuovi dai preferiti", atribuirA: "Assegna a…", etiquetar: "Etichetta chat",
  limparConversa: "Svuota chat", apagarConversa: "Elimina chat", bloquear: "Blocca", desbloquear: "Sblocca",
  confirmarLimpar: "Svuotare questa chat? I messaggi non saranno più visibili qui.", confirmarApagarConversa: "Eliminare questa chat?",
  confirmarBloquear: "Bloccare {nome}? Non riceverai più messaggi né chiamate da questo contatto.",
  dadosContacto: "Info contatto", dadosGrupo: "Info gruppo", pesquisarNaConversa: "Cerca messaggi", selecionarMensagens: "Seleziona messaggi",
  fecharConversa: "Chiudi chat", atribuir: "Assegna", atribuidaA: "Assegnata a", ninguem: "Nessuno", atribuirAMim: "Assegna a me", estado: "Stato",
  aberta: "Aperta", pendenteEstado: "In attesa", resolvida: "Risolta", adiada: "Posticipata", adiarAte: "Posticipa fino a…",
  aVer: "{nome} sta guardando", aEscreverAgente: "{nome} sta scrivendo…", nFixadas: "{n, plural, one {# messaggio fissato} other {# messaggi fissati}}",
  dadosMensagem: "Info messaggio", responder: "Rispondi", reagir: "Reagisci", reencaminhar: "Inoltra", fixar: "Fissa", desafixar: "Sblocca",
  favoritar: "Importante", desfavoritar: "Non importante", copiar: "Copia", editar: "Modifica", selecionar: "Seleziona", descarregar: "Scarica",
  copiado: "Copiato", apagarMensagem: "Eliminare il messaggio?", apagarMensagens: "{n, plural, one {Eliminare il messaggio?} other {Eliminare # messaggi?}}",
  apagarParaTodos: "Elimina per tutti", apagarParaMim: "Elimina per me", aEditar: "Modifica del messaggio",
  nSelecionadas: "{n, plural, one {# selezionato} other {# selezionati}}", reacoes: "Reazioni", tocarParaRemover: "Fai clic per rimuovere",
  reencaminharPara: "Inoltra messaggio a", maxReencaminhar: "Puoi inoltrare al massimo a 5 chat", recentes: "Chat recenti",
  escreva: "Scrivi un messaggio", notaInternaPh: "Scrivi una nota visibile solo al team", enviar: "Invia", anexar: "Allega", emojis: "Emoji",
  gravarVoz: "Registra messaggio vocale", pararGravacao: "Ferma e invia", pausar: "Pausa", continuar: "Riprendi", descartar: "Scarta",
  fotosVideos: "Foto e video", camara: "Fotocamera", notaInterna: "Nota interna", soEquipa: "Visibile solo al team", legenda: "Aggiungi una didascalia",
  adicionar: "Aggiungi", largarAqui: "Rilascia qui i file", optedOut: "Questo contatto ha chiesto di non ricevere messaggi",
  limiteNovos: "Hai raggiunto il limite di nuovi contatti per oggi", depressa: "Stai inviando troppo in fretta. Potrai inviare di nuovo alle {hora}.",
  semPermissao: "Questa sessione può solo leggere le chat", bloqueado: "Hai bloccato questo contatto. Sbloccalo per inviare messaggi.",
  respostasRapidas: "Risposte rapide", semResultados: "Nessun risultato", microfoneRecusado: "Il browser non ha consentito il microfono",
  agendar: "Programma invio", agendadaPara: "Programmato per il {data}", dataHora: "Data e ora",
  perguntaSondagem: "Domanda", opcao: "Opzione {n}", variasRespostas: "Consenti più risposte", criarSondagem: "Crea sondaggio",
  nome: "Nome", numero: "Numero", enviarContacto: "Invia contatto", velocidade: "Velocità",
  mediaLigacoesDocs: "Media, link e documenti", mensagensFavoritas: "Messaggi importanti", etiquetas: "Etichette", notasInternas: "Note interne",
  semNotas: "Ancora nessuna nota", participantes: "{n, plural, one {# partecipante} other {# partecipanti}}", admin: "Admin", recado: "Info",
  empresa: "Account business", notaContacto: "Nota del contatto", media: "Media", ligacoes: "Link", documentos: "Documenti", audios: "Audio",
  sondagens: "Sondaggi", fotos: "Foto", videos: "Video", lidaEm: "Letto", entregueEm: "Consegnato",
  escreverNumero: "Scrivi a un numero", numeroPh: "Numero con prefisso, es. 393471234567", abrir: "Apri",
  naoEstaNoWhatsapp: "Questo numero non è su WhatsApp", contactos: "Contatti", aConfirmar: "Verifica…",
  avisoPrimeiro: "I primi contatti hanno un limite giornaliero, per proteggere il numero.",
  definicoes: "Impostazioni", tema: "Tema", claro: "Chiaro", escuro: "Scuro", doSistema: "Predefinito di sistema", idioma: "Lingua", notificacoes: "Notifiche",
  notifAmbiente: "Notifiche desktop", som: "Suono", preverTexto: "Mostra anteprima", soAtribuidas: "Solo chat assegnate a me",
  conversasDef: "Chat", enterEnvia: "Invio per inviare", duploClique: "Doppio clic su un messaggio per reagire con ❤️",
  enviarAEscrever: "Mostra «sta scrivendo…» al contatto", atalhos: "Scorciatoie da tastiera", tamanhoLetra: "Dimensione testo", pequena: "Piccolo", normal: "Normale", grande: "Grande",
  terminarSessao: "Esci dalla casella", marcarTodasLidas: "Segna tutte come lette", selecionarConversas: "Seleziona chat",
  semLigacaoPc: "Computer non connesso. Nuovo tentativo…", telemovelSemLigacao: "Il telefono del numero è offline. I messaggi partiranno quando torna.",
  aLigar: "Connessione…", sessaoTerminou: "La sessione è terminata", entrarOutraVez: "Accedi di nuovo", semConversas: "Ancora nessuna chat",
  boasVindasTitulo: "Casella delle chat", boasVindas: "Scegli una chat per iniziare. I messaggi partono dal numero collegato e arrivano qui in tempo reale.",
  poweredBy: "con Z·TitusOne", demo: "Dimostrazione con dati fittizi", mensagensPesquisa: "Messaggi", conversasPesquisa: "Chat",
  irParaFim: "Vai al messaggio più recente", votos: "{n, plural, one {# voto} other {# voti}}", verVotos: "Vedi voti", abrirMapa: "Apri nella mappa",
  mensagem: "Messaggio", verOpcoes: "Vedi opzioni", voce: "Tu", paginas: "{n, plural, one {# pagina} other {# pagine}}",
  erroGenerico: "Qualcosa è andato storto. Riprova.", indisponivel: "Questa funzione non è disponibile su questo numero",
  conversaSeguinte: "Chat successiva", conversaAnterior: "Chat precedente", fecharEsc: "Chiudi chat, menu o pannello",
  marcarLidaNaoLida: "Segna come letta / da leggere", arquivarAtalho: "Archivia", fixarAtalho: "Fissa", perfil: "Profilo",
  pesquisaAlargada: "Ricerca estesa", velocidadeVoz: "Velocità del messaggio vocale", editarUltima: "Modifica l’ultimo messaggio (casella vuota)",
  papel_viewer: "Lettura", papel_agent: "Agente", papel_supervisor: "Supervisore", papel_admin: "Amministratore",
  carregarAntigas: "Carica messaggi meno recenti", sistema: "Messaggio di sistema", chamadaPerdida: "Chiamata vocale persa",
  respondeu: "Ha risposto", opcoesLista: "Opzioni", fotoDe: "Foto di {nome}", duracao: "Durata {d}",
  soTeclado: "Usa le frecce per spostarti e Invio per aprire", novaMensagemDe: "Nuovo messaggio da {nome}: {texto}",
  porLerCurto: "{n, plural, one {# da leggere} other {# da leggere}}", nenhumaConversaSelecionada: "Nessuna chat aperta", grupo: "Gruppo", vocePrefixo: "Tu:", enviarPara: "Invia a {nome}",
};

const de: Dic = {
  ...en,
  fixar24h: "24 Stunden", fixar7d: "7 Tage", fixar30d: "30 Tage", denunciar: "Melden", confirmarDenunciar: "{nome} melden? Die neuesten Nachrichten werden an WhatsApp weitergeleitet.", bloquearTambem: "Auch blockieren", denunciado: "Kontakt gemeldet", 
  conversas: "Chats", novaConversa: "Neuer Chat", pesquisar: "Suchen", pesquisarOuComecar: "Suchen oder neuen Chat beginnen",
  todas: "Alle", naoLidasFiltro: "Ungelesen", favoritas: "Favoriten", grupos: "Gruppen", minhas: "Meine", semAtribuicao: "Nicht zugewiesen",
  pendentes: "Wartend", resolvidas: "Erledigt", arquivadas: "Archiviert", voltar: "Zurück", fechar: "Schließen", ontem: "Gestern", hoje: "Heute",
  rascunho: "Entwurf:", aEscrever: "schreibt…", aGravar: "nimmt Audio auf…", online: "online",
  vistoHoje: "zuletzt online heute um {hora}", vistoOntem: "zuletzt online gestern um {hora}", vistoEm: "zuletzt online am {data}",
  nPorLer: "{n, plural, one {# ungelesene Nachricht} other {# ungelesene Nachrichten}}", fixada: "angeheftet", silenciada: "stummgeschaltet",
  foto: "Foto", video: "Video", audio: "Audio", notaVoz: "Sprachnachricht", documento: "Dokument", autocolante: "Sticker",
  localizacao: "Standort", contacto: "Kontakt", sondagem: "Umfrage", evento: "Veranstaltung", chamada: "Anruf", verUmaVez: "Einmal ansehen",
  abraNoTelemovel: "Auf dem Telefon öffnen", mensagemApagada: "Diese Nachricht wurde gelöscht", apagouMensagem: "Du hast diese Nachricht gelöscht", editada: "Bearbeitet",
  pendente: "Wird gesendet", enviada: "Gesendet", entregue: "Zugestellt", lida: "Gelesen", ouvida: "Abgespielt", naoSaiu: "Nicht gesendet", agendada: "Geplant",
  tentarOutraVez: "Erneut versuchen", naoFoiPossivelEnviar: "Senden fehlgeschlagen", apagar: "Löschen", cancelar: "Abbrechen", guardar: "Speichern",
  arquivar: "Chat archivieren", desarquivar: "Chat dearchivieren", silenciar: "Benachrichtigungen stummschalten", desativarSilencio: "Stummschaltung aufheben",
  oitoHoras: "8 Stunden", umaSemana: "1 Woche", sempre: "Immer", fixarConversa: "Chat anheften", desafixarConversa: "Chat loslösen",
  maxFixadas: "Du kannst nur bis zu 3 Chats anheften", marcarNaoLida: "Als ungelesen markieren", marcarLida: "Als gelesen markieren",
  adicionarFavoritos: "Zu Favoriten hinzufügen", removerFavoritos: "Aus Favoriten entfernen", atribuirA: "Zuweisen an…", etiquetar: "Label vergeben",
  limparConversa: "Chat leeren", apagarConversa: "Chat löschen", bloquear: "Blockieren", desbloquear: "Freigeben",
  confirmarLimpar: "Diesen Chat leeren? Die Nachrichten werden hier nicht mehr angezeigt.", confirmarApagarConversa: "Diesen Chat löschen?",
  confirmarBloquear: "{nome} blockieren? Du erhältst keine Nachrichten und Anrufe mehr von diesem Kontakt.",
  dadosContacto: "Kontaktinfo", dadosGrupo: "Gruppeninfo", pesquisarNaConversa: "Nachrichten suchen", selecionarMensagens: "Nachrichten auswählen",
  fecharConversa: "Chat schließen", atribuir: "Zuweisen", atribuidaA: "Zugewiesen an", ninguem: "Niemand", atribuirAMim: "Mir zuweisen", estado: "Status",
  aberta: "Offen", pendenteEstado: "Wartend", resolvida: "Erledigt", adiada: "Zurückgestellt", adiarAte: "Zurückstellen bis…",
  aVer: "{nome} sieht sich das an", aEscreverAgente: "{nome} schreibt…", nFixadas: "{n, plural, one {# angeheftete Nachricht} other {# angeheftete Nachrichten}}",
  dadosMensagem: "Nachrichteninfo", responder: "Antworten", reagir: "Reagieren", reencaminhar: "Weiterleiten", fixar: "Anheften", desafixar: "Loslösen",
  favoritar: "Mit Stern markieren", desfavoritar: "Stern entfernen", copiar: "Kopieren", editar: "Bearbeiten", selecionar: "Auswählen", descarregar: "Herunterladen",
  copiado: "Kopiert", apagarMensagem: "Nachricht löschen?", apagarMensagens: "{n, plural, one {Nachricht löschen?} other {# Nachrichten löschen?}}",
  apagarParaTodos: "Für alle löschen", apagarParaMim: "Für mich löschen", aEditar: "Nachricht bearbeiten",
  nSelecionadas: "{n, plural, one {# ausgewählt} other {# ausgewählt}}", reacoes: "Reaktionen", tocarParaRemover: "Zum Entfernen klicken",
  reencaminharPara: "Nachricht weiterleiten an", maxReencaminhar: "Du kannst an höchstens 5 Chats weiterleiten", recentes: "Letzte Chats",
  escreva: "Nachricht schreiben", notaInternaPh: "Notiz schreiben, die nur das Team sieht", enviar: "Senden", anexar: "Anhängen", emojis: "Emojis",
  gravarVoz: "Sprachnachricht aufnehmen", pararGravacao: "Stoppen und senden", pausar: "Pause", continuar: "Fortsetzen", descartar: "Verwerfen",
  fotosVideos: "Fotos und Videos", camara: "Kamera", notaInterna: "Interne Notiz", soEquipa: "Nur das Team sieht das", legenda: "Bildunterschrift hinzufügen",
  adicionar: "Hinzufügen", largarAqui: "Dateien hier ablegen", optedOut: "Dieser Kontakt möchte keine Nachrichten erhalten",
  limiteNovos: "Du hast das heutige Limit für neue Kontakte erreicht", depressa: "Du sendest zu schnell. Du kannst um {hora} wieder senden.",
  semPermissao: "Diese Sitzung kann Chats nur lesen", bloqueado: "Du hast diesen Kontakt blockiert. Gib ihn frei, um Nachrichten zu senden.",
  respostasRapidas: "Schnellantworten", semResultados: "Keine Ergebnisse", microfoneRecusado: "Der Browser hat das Mikrofon nicht freigegeben",
  agendar: "Senden planen", agendadaPara: "Geplant für {data}", dataHora: "Datum und Uhrzeit",
  perguntaSondagem: "Frage", opcao: "Option {n}", variasRespostas: "Mehrere Antworten erlauben", criarSondagem: "Umfrage erstellen",
  nome: "Name", numero: "Nummer", enviarContacto: "Kontakt senden", velocidade: "Geschwindigkeit",
  mediaLigacoesDocs: "Medien, Links und Doks", mensagensFavoritas: "Markierte Nachrichten", etiquetas: "Labels", notasInternas: "Interne Notizen",
  semNotas: "Noch keine Notizen", participantes: "{n, plural, one {# Mitglied} other {# Mitglieder}}", admin: "Admin", recado: "Info",
  empresa: "Business-Konto", notaContacto: "Kontaktnotiz", media: "Medien", ligacoes: "Links", documentos: "Doks", audios: "Audio",
  sondagens: "Umfragen", fotos: "Fotos", videos: "Videos", lidaEm: "Gelesen", entregueEm: "Zugestellt",
  escreverNumero: "Nachricht an eine Nummer", numeroPh: "Nummer mit Ländervorwahl, z. B. 4915112345678", abrir: "Öffnen",
  naoEstaNoWhatsapp: "Diese Nummer ist nicht bei WhatsApp", contactos: "Kontakte", aConfirmar: "Wird geprüft…",
  avisoPrimeiro: "Für Erstkontakte gilt ein Tageslimit, um die Nummer zu schützen.",
  definicoes: "Einstellungen", tema: "Design", claro: "Hell", escuro: "Dunkel", doSistema: "Systemstandard", idioma: "Sprache", notificacoes: "Benachrichtigungen",
  notifAmbiente: "Desktop-Benachrichtigungen", som: "Ton", preverTexto: "Vorschau anzeigen", soAtribuidas: "Nur mir zugewiesene Chats",
  conversasDef: "Chats", enterEnvia: "Eingabetaste zum Senden", duploClique: "Doppelklick auf eine Nachricht reagiert mit ❤️",
  enviarAEscrever: "„schreibt…“ dem Kontakt anzeigen", atalhos: "Tastenkombinationen", tamanhoLetra: "Schriftgröße", pequena: "Klein", normal: "Normal", grande: "Groß",
  terminarSessao: "Vom Posteingang abmelden", marcarTodasLidas: "Alle als gelesen markieren", selecionarConversas: "Chats auswählen",
  semLigacaoPc: "Computer nicht verbunden. Neuer Versuch…", telemovelSemLigacao: "Das Telefon der Nummer ist offline. Nachrichten gehen raus, sobald es zurück ist.",
  aLigar: "Verbinden…", sessaoTerminou: "Die Sitzung ist abgelaufen", entrarOutraVez: "Erneut anmelden", semConversas: "Noch keine Chats",
  boasVindasTitulo: "Gemeinsamer Posteingang", boasVindas: "Wähle einen Chat, um zu beginnen. Nachrichten gehen von der verbundenen Nummer aus und kommen hier in Echtzeit an.",
  poweredBy: "mit Z·TitusOne", demo: "Demo mit erfundenen Daten", mensagensPesquisa: "Nachrichten", conversasPesquisa: "Chats",
  irParaFim: "Zur neuesten Nachricht", votos: "{n, plural, one {# Stimme} other {# Stimmen}}", verVotos: "Stimmen ansehen", abrirMapa: "In Karten öffnen",
  mensagem: "Nachricht", verOpcoes: "Optionen ansehen", voce: "Du", paginas: "{n, plural, one {# Seite} other {# Seiten}}",
  erroGenerico: "Etwas ist schiefgelaufen. Bitte erneut versuchen.", indisponivel: "Diese Funktion ist für diese Nummer nicht verfügbar",
  conversaSeguinte: "Nächster Chat", conversaAnterior: "Vorheriger Chat", fecharEsc: "Chat, Menü oder Bereich schließen",
  marcarLidaNaoLida: "Als gelesen / ungelesen markieren", arquivarAtalho: "Archivieren", fixarAtalho: "Anheften", perfil: "Profil",
  pesquisaAlargada: "Erweiterte Suche", velocidadeVoz: "Geschwindigkeit der Sprachnachricht", editarUltima: "Letzte Nachricht bearbeiten (leeres Feld)",
  papel_viewer: "Lesen", papel_agent: "Agent", papel_supervisor: "Supervisor", papel_admin: "Administrator",
  carregarAntigas: "Ältere Nachrichten laden", sistema: "Systemnachricht", chamadaPerdida: "Verpasster Sprachanruf",
  respondeu: "Hat geantwortet", opcoesLista: "Optionen", fotoDe: "Foto von {nome}", duracao: "Dauer {d}",
  soTeclado: "Mit den Pfeiltasten bewegen, mit der Eingabetaste öffnen", novaMensagemDe: "Neue Nachricht von {nome}: {texto}",
  porLerCurto: "{n, plural, one {# ungelesen} other {# ungelesen}}", nenhumaConversaSelecionada: "Kein Chat geöffnet", grupo: "Gruppe", vocePrefixo: "Du:", enviarPara: "An {nome} senden",
};

export const IDIOMAS: Record<string, Partial<Dic>> = { "pt-PT": pt, "pt-BR": ptBR, en, es, fr, it, de };
export const NOMES_IDIOMAS: Record<string, string> = { "pt-PT": "Português (Portugal)", "pt-BR": "Português (Brasil)", en: "English", es: "Español", fr: "Français", it: "Italiano", de: "Deutsch" };

/** Escolhe o idioma: pedido explícito › idiomas do browser › pt-PT. */
export function escolherIdioma(pedido?: string | null, doBrowser: readonly string[] = typeof navigator !== "undefined" ? navigator.languages ?? [navigator.language] : []): string {
  const tentar = (l: string | null | undefined): string | null => {
    if (!l) return null;
    const x = l.trim().replace("_", "-");
    const low = x.toLowerCase();
    if (low === "pt-br") return "pt-BR";
    if (low === "pt" || low.startsWith("pt-")) return "pt-PT";
    const base = low.split("-")[0];
    return ["en", "es", "fr", "it", "de"].includes(base) ? base : null;
  };
  return tentar(pedido) ?? doBrowser.map(tentar).find(Boolean) ?? "pt-PT";
}

/** Subconjunto de ICU: `{n, plural, one {...} other {...}}` (com `#`) e `{nome}`. */
export function icu(modelo: string, vars: Record<string, string | number> = {}, idioma = "pt-PT"): string {
  let s = modelo;
  // plurais (podem conter {var} lá dentro)
  s = substituirPlurais(s, vars, idioma);
  return s.replace(/\{(\w+)\}/g, (x, k: string) => (k in vars ? String(vars[k]) : x));
}

function substituirPlurais(s: string, vars: Record<string, string | number>, idioma: string): string {
  const re = /\{(\w+),\s*plural,\s*/g;
  let m: RegExpExecArray | null;
  let saida = "", desde = 0;
  while ((m = re.exec(s))) {
    // encontrar o fecho equilibrado
    let i = m.index + m[0].length, nivel = 1;
    const ini = i;
    while (i < s.length && nivel > 0) { if (s[i] === "{") nivel++; else if (s[i] === "}") nivel--; i++; }
    const corpo = s.slice(ini, i - 1);
    const n = Number(vars[m[1]] ?? 0);
    const opcoes: Record<string, string> = {};
    const reOp = /(=\d+|zero|one|two|few|many|other)\s*\{/g;
    let o: RegExpExecArray | null;
    while ((o = reOp.exec(corpo))) {
      let j = o.index + o[0].length, nv = 1; const a = j;
      while (j < corpo.length && nv > 0) { if (corpo[j] === "{") nv++; else if (corpo[j] === "}") nv--; j++; }
      opcoes[o[1]] = corpo.slice(a, j - 1);
      reOp.lastIndex = j;
    }
    let cat = "other";
    try { cat = new Intl.PluralRules(idioma).select(n); } catch { cat = n === 1 ? "one" : "other"; }
    const escolhido = opcoes[`=${n}`] ?? opcoes[cat] ?? opcoes.other ?? "";
    saida += s.slice(desde, m.index) + escolhido.replace(/#/g, new Intl.NumberFormat(idioma).format(n));
    desde = i; re.lastIndex = i;
  }
  return saida + s.slice(desde);
}

export class Tradutor {
  idioma: string;
  private extra: Partial<Record<string, string>> = {};
  constructor(idioma = "pt-PT") { this.idioma = escolherIdioma(idioma); }
  definir(idioma: string) { this.idioma = escolherIdioma(idioma); }
  substituir(strings: Partial<Record<string, string>>) { this.extra = { ...this.extra, ...strings }; }
  t(chave: Chave, vars: Record<string, string | number> = {}): string {
    const modelo = this.extra[chave] ?? IDIOMAS[this.idioma]?.[chave] ?? en[chave] ?? pt[chave] ?? String(chave);
    return icu(modelo, vars, this.idioma);
  }
  /** Hora curta (14:05). */
  hora(d: Date | string): string { return new Intl.DateTimeFormat(this.idioma, { hour: "2-digit", minute: "2-digit" }).format(new Date(d)); }
  /** Data curta (27/12/2026). */
  data(d: Date | string): string { return new Intl.DateTimeFormat(this.idioma, { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(d)); }
  dataHora(d: Date | string): string { return new Intl.DateTimeFormat(this.idioma, { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(d)); }
  diaSemana(d: Date | string): string { const s = new Intl.DateTimeFormat(this.idioma, { weekday: "long" }).format(new Date(d)); return s.charAt(0).toUpperCase() + s.slice(1); }
  /** Hora na lista de conversas: hoje «14:05», ontem «Ontem», última semana o dia, antes a data. */
  quandoLista(d: Date | string | null | undefined, agora = new Date()): string {
    if (!d) return "";
    const x = new Date(d);
    const dias = diasEntre(x, agora);
    if (dias === 0) return this.hora(x);
    if (dias === 1) return this.t("ontem");
    if (dias < 7) return this.diaSemana(x);
    return this.data(x);
  }
  /** Separador de dia na conversa. */
  separadorDia(d: Date | string, agora = new Date()): string {
    const x = new Date(d);
    const dias = diasEntre(x, agora);
    if (dias === 0) return this.t("hoje");
    if (dias === 1) return this.t("ontem");
    if (dias < 7) return this.diaSemana(x);
    return new Intl.DateTimeFormat(this.idioma, { day: "numeric", month: "long", year: "numeric" }).format(x);
  }
  duracao(seg: number): string { const s = Math.max(0, Math.round(seg)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }
  bytes(n?: number): string {
    if (!n && n !== 0) return "";
    const u = ["B", "KB", "MB", "GB"]; let i = 0; let v = n;
    while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
    return `${new Intl.NumberFormat(this.idioma, { maximumFractionDigits: i ? 1 : 0 }).format(v)} ${u[i]}`;
  }
}

/** Dias de calendário entre duas datas (no fuso do browser). */
export function diasEntre(a: Date, b: Date): number {
  const d0 = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const d1 = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
  return Math.round((d1 - d0) / 86_400_000);
}
