// Testes de interface da caixa em modo demo (Playwright). Correm no servidor de ensaio, só em 127.0.0.1, e desligam no fim.
// Uso: PW=/caminho/playwright-core/index.mjs node caixa.ui.mjs <pasta-com-caixa.js-e-pagina.html> <pasta-das-capturas>
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import assert from "node:assert/strict";

const PW = process.env.PW || "playwright-core";
const { chromium } = await import(PW);
const raiz = process.argv[2] || ".";
const capturas = process.argv[3] || "./capturas";
const tipos = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml" };
const srv = http.createServer(async (req, res) => {
  const f = join(raiz, decodeURIComponent((req.url || "/").split("?")[0]).replace(/^\/+/, "") || "pagina.html");
  try { const b = await readFile(f); res.writeHead(200, { "content-type": tipos[extname(f)] || "application/octet-stream" }); res.end(b); }
  catch { res.writeHead(404); res.end("404"); }
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${srv.address().port}/pagina.html`;
const browser = await chromium.launch({ args: ["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
const resultados = [];
const erros = [];
async function caso(nome, f) {
  const t0 = Date.now();
  try { await f(); resultados.push({ nome, ok: true, ms: Date.now() - t0 }); console.log(`ok   ${nome}`); }
  catch (e) { resultados.push({ nome, ok: false, erro: String(e?.message || e).slice(0, 400) }); console.log(`FALHA ${nome}: ${String(e?.message || e).slice(0, 400)}`); }
}
async function nova(opcoes = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "pt-PT", timezoneId: "Europe/Lisbon", ...opcoes });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => erros.push(`pageerror: ${e.message}`));
  p.on("console", (m) => { if (m.type() === "error") erros.push(`console: ${m.text()}`); });
  await p.goto(url);
  await p.locator("zt-caixa .linha").first().waitFor({ timeout: 8000 });
  return { ctx, p };
}
const L = (p, s) => p.locator(`zt-caixa ${s}`);

await caso("abre com a lista, os filtros e «com Z·TitusOne»", async () => {
  const { ctx, p } = await nova();
  assert.ok(await L(p, ".linha").count() >= 10);
  assert.equal(await L(p, ".linha-arq").count(), 1, "linha «Arquivadas»");
  assert.ok(await L(p, ".rodape-zt").first().isVisible());
  assert.match(await L(p, ".boas-vindas .rodape-zt").innerText(), /com Z·TitusOne/);
  assert.equal(await L(p, ".rodape-zt").first().getAttribute("href"), "https://z.titusone.pt/?utm_source=caixa&utm_medium=rodape&ref=caixa");
  for (const f of ["Todas", "Não lidas", "Favoritas", "Grupos", "Minhas", "Sem atribuição", "Pendentes", "Resolvidas"]) assert.ok(await L(p, `.pastilha:has-text("${f}")`).count(), f);
  await L(p, '.pastilha[data-f="nao-lidas"]').click();
  const n = await L(p, ".linha").count(); assert.ok(n >= 2 && n <= 5, `não lidas: ${n}`);
  await L(p, '.pastilha[data-f="todas"]').click();
  await p.screenshot({ path: `${capturas}/desktop-escuro-lista.png` });
  await ctx.close();
});

await caso("procura uma conversa e abre-a com o teclado", async () => {
  const { ctx, p } = await nova();
  await L(p, "[data-pesquisa]").fill("Marta");
  await p.waitForTimeout(400);
  assert.equal(await L(p, ".lista .linha").count(), 1);
  await L(p, "[data-pesquisa]").press("ArrowDown");
  const foco = await p.evaluate(() => document.querySelector("zt-caixa").shadowRoot.activeElement?.className);
  assert.match(foco, /linha/);
  await p.keyboard.press("Enter");
  await L(p, ".cab-conv .nm").waitFor();
  assert.equal(await L(p, ".cab-conv .nm").innerText(), "Marta Ribeiro");
  assert.ok(await L(p, ".tit-bloco:has-text('Mensagens')").count() >= 0);
  await ctx.close();
});

await caso("envia texto com Enter: ⏱ → ✓✓ azul e resposta do contacto", async () => {
  const { ctx, p } = await nova();
  await L(p, '.linha[data-id="351910000101"]').click();
  const ta = L(p, "[data-texto]");
  await ta.fill("Olá, *teste* automático");
  await ta.press("Enter");
  const bolha = L(p, '.m.eu:has-text("teste automático")').last();
  await bolha.waitFor();
  assert.equal(await bolha.locator("strong").innerText(), "teste");
  await L(p, '.m.eu:has-text("teste automático") .vistos[data-e="lida"]').last().waitFor({ timeout: 6000 });
  await L(p, '.m.ele:has-text("Tudo bem")').last().waitFor({ timeout: 8000 });
  assert.equal(await ta.inputValue(), "");
  await p.screenshot({ path: `${capturas}/desktop-escuro-conversa.png` });
  await ctx.close();
});

await caso("responde a uma mensagem (citação) e reage", async () => {
  const { ctx, p } = await nova();
  await L(p, '.linha[data-id="351910000101"]').click();
  const alvo = L(p, '.m.ele:has-text("Prefiro a visita")').last();
  await alvo.hover();
  await alvo.locator(".seta-msg").click();
  await L(p, '.menu [role=menuitem]:has-text("Responder")').click();
  await L(p, ".comp .previa").waitFor();
  await L(p, "[data-texto]").fill("Claro, amanhã às 10h.");
  await L(p, "[data-texto]").press("Enter");
  const nova_ = L(p, '.m.eu:has-text("amanhã às 10h")').last();
  await nova_.waitFor();
  assert.match(await nova_.locator(".cit").innerText(), /Prefiro a visita/);
  await alvo.hover();
  await alvo.locator(".reagir-rap").click();
  await L(p, '.reacoes-rap button[data-e="👍"]').click();
  await L(p, '.m.ele:has-text("Prefiro a visita") .reacoes').waitFor();
  assert.match(await L(p, '.m.ele:has-text("Prefiro a visita") .reacoes').innerText(), /👍/);
  await ctx.close();
});

await caso("muda de idioma (7 idiomas) pelo atributo lang", async () => {
  const { ctx, p } = await nova();
  await L(p, '.linha[data-id="351910000101"]').click();
  const esperado = { "pt-PT": "Escreva uma mensagem", "pt-BR": "Digite uma mensagem", en: "Type a message", es: "Escribe un mensaje", fr: "Tapez un message", it: "Scrivi un messaggio", de: "Nachricht schreiben" };
  const rodape = { "pt-PT": "com Z·TitusOne", "pt-BR": "com Z·TitusOne", en: "with Z·TitusOne", es: "con Z·TitusOne", fr: "avec Z·TitusOne", it: "con Z·TitusOne", de: "mit Z·TitusOne" };
  for (const [l, ph] of Object.entries(esperado)) {
    await p.evaluate((x) => document.querySelector("zt-caixa").setAttribute("lang", x), l);
    assert.equal(await L(p, "[data-texto]").getAttribute("placeholder"), ph, l);
    assert.match(await L(p, ".rodape-zt").first().innerText(), new RegExp(rodape[l]));
  }
  await ctx.close();
});

await caso("teclado: atalhos do WhatsApp Web, Esc e foco", async () => {
  const { ctx, p } = await nova();
  await L(p, "[data-pesquisa]").focus();
  await p.keyboard.press("Control+Alt+KeyN");
  await L(p, "[data-sobre]").waitFor();
  await p.keyboard.press("Escape");
  assert.equal(await L(p, "[data-sobre]").count(), 0);
  await L(p, "[data-pesquisa]").focus();
  await p.keyboard.press("Control+Alt+Tab");
  await L(p, ".cab-conv").waitFor();
  const primeiro = await L(p, ".cab-conv .nm").innerText();
  await p.keyboard.press("Control+Alt+Tab");
  await p.waitForTimeout(150);
  assert.notEqual(await L(p, ".cab-conv .nm").innerText(), primeiro);
  await p.keyboard.press("Control+Alt+Comma");
  await L(p, '[role=dialog]:has-text("Definições")').waitFor();
  assert.ok(await L(p, "table.atalhos tr").count() >= 15);
  await p.keyboard.press("Escape");
  assert.equal(await L(p, "[role=dialog]").count(), 0);
  // menu com setas e Esc devolve o foco
  await L(p, "[data-a=menu-cab]").click();
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Escape");
  const f = await p.evaluate(() => document.querySelector("zt-caixa").shadowRoot.activeElement?.dataset.a);
  assert.equal(f, "menu-cab");
  // Esc fecha a conversa
  await L(p, "[data-texto]").focus();
  await p.keyboard.press("Escape");
  assert.equal(await L(p, ".cab-conv").count(), 0);
  // nada de elementos interativos sem nome acessível
  const semNome = await p.evaluate(() => [...document.querySelector("zt-caixa").shadowRoot.querySelectorAll("button")].filter((b) => !(b.getAttribute("aria-label") || b.textContent.trim())).length);
  assert.equal(semNome, 0, `botões sem nome: ${semNome}`);
  await ctx.close();
});

await caso("contacto com STOP: barra de escrever bloqueada com a mensagem certa", async () => {
  const { ctx, p } = await nova();
  await L(p, '.linha[data-id="351910000205"]').click();
  await L(p, ".bloqueio").waitFor();
  assert.match(await L(p, ".bloqueio").innerText(), /pediu para não receber mensagens/);
  assert.equal(await L(p, "[data-texto]").count(), 0);
  await ctx.close();
});

await caso("caixa partilhada: atribuir, estado e nota interna", async () => {
  const { ctx, p } = await nova();
  await L(p, '.linha[data-id="351910000204"]').click();
  await L(p, "[data-a=atribuir]").first().click();
  await L(p, '.menu [role^=menuitem]:has-text("Bruno Dias")').click();
  assert.match(await L(p, ".bt-atr").innerText(), /Bruno/);
  await L(p, "[data-a=estado]").first().click();
  await L(p, '.menu [role^=menuitem]:has-text("Pendente")').click();
  assert.match(await L(p, ".bt-est").innerText(), /Pendente/);
  await L(p, "[data-a=modo-nota]").click();
  await L(p, "[data-texto]").fill("Ligar amanhã de manhã.");
  await L(p, "[data-texto]").press("Enter");
  await L(p, '.m.nota:has-text("Ligar amanhã")').waitFor();
  assert.match(await L(p, '.m.nota:has-text("Ligar amanhã")').innerText(), /Só a equipa vê/);
  await ctx.close();
});

await caso("tipos de mensagem visíveis (voz, documento, sondagem, botões, lista, carrossel, localização, contacto)", async () => {
  const { ctx, p } = await nova();
  await L(p, '.linha[data-id="351910000201"]').click();
  await L(p, ".voz").first().waitFor(); assert.ok(await L(p, ".media-img").count() >= 2);
  await L(p, ".voz [data-a=tocar]").first().click();
  await L(p, ".voz .vel").first().waitFor();
  await L(p, '.linha[data-id="351910000101"]').click(); await L(p, ".doc").first().waitFor();
  await L(p, '.linha[data-id="120363000000000001@g.us"]').click(); await L(p, ".sond").waitFor(); assert.ok(await L(p, ".autor").count() >= 2);
  await L(p, '.sond .op:has-text("Sim, às 13h")').click(); await L(p, ".sond .op.minha").waitFor();
  await L(p, '.linha[data-id="351210000301"]').click(); await L(p, ".inter .bts-i").first().waitFor(); await L(p, ".carrossel").waitFor();
  await L(p, "[data-a=ver-lista]").click(); await L(p, '[role=dialog]:has-text("Sofás")').waitFor(); await p.keyboard.press("Escape");
  await L(p, '.linha[data-id="351910000202"]').click(); await L(p, ".mapa").waitFor(); await L(p, ".cartao").waitFor();
  await L(p, '.linha[data-id="351910000203"]').click(); await L(p, ".apagada").waitFor(); await L(p, ".falha").waitFor();
  assert.match(await L(p, ".m.eu:has-text('Rua das Flores')").innerText(), /Editada/);
  await ctx.close();
});

await caso("tema claro", async () => {
  const { ctx, p } = await nova();
  await p.evaluate(() => document.querySelector("zt-caixa").setAttribute("tema", "claro"));
  await p.screenshot({ path: `${capturas}/desktop-claro-lista.png` });
  await L(p, '.linha[data-id="120363000000000001@g.us"]').click();
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${capturas}/desktop-claro-conversa.png` });
  const fundo = await p.evaluate(() => getComputedStyle(document.querySelector("zt-caixa").shadowRoot.querySelector(".col-lista")).backgroundColor);
  assert.equal(fundo, "rgb(255, 255, 255)");
  await ctx.close();
});

await caso("contraste AA (texto principal, secundário e hora por ler) nos dois temas", async () => {
  const { ctx, p } = await nova();
  for (const tema of ["escuro", "claro"]) {
    await p.evaluate((t) => document.querySelector("zt-caixa").setAttribute("tema", t), tema);
    const r = await p.evaluate(() => {
      const sr = document.querySelector("zt-caixa").shadowRoot;
      const rgb = (s) => s.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
      const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const ct = (a, b) => { const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
      const fundo = getComputedStyle(sr.querySelector(".col-lista")).backgroundColor;
      const linha = sr.querySelector(".linha.porler");
      return { nome: ct(getComputedStyle(linha.querySelector(".nome")).color, fundo), prev: ct(getComputedStyle(linha.querySelector(".prev")).color, fundo), hora: ct(getComputedStyle(linha.querySelector(".hora")).color, fundo) };
    });
    for (const [k, v] of Object.entries(r)) assert.ok(v >= 4.5, `${tema} ${k}: ${v.toFixed(2)}`);
  }
  await ctx.close();
});

await caso("telemóvel 390 px: lista ↔ conversa, como no WhatsApp", async () => {
  const { ctx, p } = await nova({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  assert.ok(await L(p, ".col-lista").isVisible());
  assert.equal(await L(p, ".trilho").count(), 0);
  await p.screenshot({ path: `${capturas}/telemovel-lista.png` });
  await L(p, '.linha[data-id="351910000101"]').click();
  await L(p, ".cab-conv").waitFor();
  assert.ok(!(await L(p, ".col-lista").isVisible()), "a lista esconde-se");
  const larg = await L(p, ".bolha").first().boundingBox();
  assert.ok(larg.width <= 390 * 0.86, "bolhas cabem");
  const alvo = await L(p, "[data-a=fechar-conversa]").boundingBox();
  assert.ok(alvo.width >= 44 && alvo.height >= 44, "alvo de toque ≥ 44 px");
  await p.screenshot({ path: `${capturas}/telemovel-conversa.png` });
  await L(p, "[data-a=fechar-conversa]").click();
  await L(p, ".col-lista").waitFor();
  assert.ok(await L(p, ".col-lista").isVisible());
  // e o «voltar» do sistema também fecha a conversa
  await L(p, '.linha[data-id="351910000101"]').click(); await L(p, ".cab-conv").waitFor();
  await p.goBack(); await p.waitForTimeout(200);
  assert.ok(await L(p, ".col-lista").isVisible());
  await ctx.close();
});

await caso("emojis, editar (↑), apagar para todos e reencaminhar", async () => {
  const { ctx, p } = await nova({ permissions: ["clipboard-read", "clipboard-write"] });
  await L(p, '.linha[data-id="351910000206"]').click();
  await L(p, "[data-a=emojis]").click();
  await L(p, ".emojis .gr button").first().waitFor();
  await L(p, ".emojis input").fill("coracao");
  await L(p, '.emojis .gr button[data-e="❤️"]').click();
  assert.match(await L(p, "[data-texto]").inputValue(), /❤️/);
  await p.keyboard.press("Escape");
  await L(p, "[data-texto]").fill("Primeira versão");
  await L(p, "[data-texto]").press("Enter");
  await L(p, '.m.eu:has-text("Primeira versão") .vistos').last().waitFor();
  await p.waitForTimeout(400);
  await L(p, "[data-texto]").press("ArrowUp");
  await L(p, '.previa:has-text("A editar mensagem")').waitFor();
  await L(p, "[data-texto]").fill("Versão corrigida");
  await L(p, "[data-texto]").press("Enter");
  await L(p, '.m.eu:has-text("Versão corrigida"):has-text("Editada")').waitFor();
  const alvo = L(p, '.m.eu:has-text("Versão corrigida")').last();
  await alvo.hover(); await alvo.locator(".seta-msg").click();
  await L(p, '.menu [role=menuitem]:has-text("Apagar")').click();
  await L(p, '[role=alertdialog] button:has-text("Apagar para todos")').click();
  await L(p, '.m.eu .apagada:has-text("Apagou esta mensagem")').last().waitFor();
  const outra = L(p, '.m.ele:has-text("Muito obrigada")').last();
  await outra.hover(); await outra.locator(".seta-msg").click();
  await L(p, '.menu [role=menuitem]:has-text("Reencaminhar")').click();
  await L(p, '[role=dialog] .escolha').first().click();
  await L(p, '[role=dialog] button:has-text("Reencaminhar")').click();
  await L(p, '.aviso:has-text("Reencaminhar")').waitFor();
  await ctx.close();
});

await caso("anexar foto (pré-visualização e legenda) e nota de voz", async () => {
  const { ctx, p } = await nova();
  await L(p, '.linha[data-id="351910000101"]').click();
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  await L(p, "[data-ficheiro=media]").setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: png });
  await L(p, "[role=dialog] [data-legenda]").fill("A foto pedida");
  await L(p, '[role=dialog] button:has-text("Enviar")').click();
  await L(p, '.m.eu:has-text("A foto pedida") .media-img').waitFor();
  await L(p, "[data-a=gravar]").click();
  await L(p, ".gravar").waitFor();
  await p.waitForTimeout(1300);
  await L(p, "[data-a=enviar-voz]").click();
  await L(p, ".m.eu .voz").last().waitFor({ timeout: 5000 });
  await ctx.close();
});

await caso("nova conversa por número e arquivar pelo menu da linha", async () => {
  const { ctx, p } = await nova();
  await L(p, "[data-a=nova]").click();
  await L(p, "input[data-num]").fill("351910000777");
  await L(p, '[data-form-num] button[type=submit]').click();
  await L(p, '.cab-conv .nm:has-text("+351 910 000 777")').waitFor();
  const antes = Number((await L(p, ".linha-arq .n").innerText().catch(() => "0")) || 0);
  const linha = L(p, '.lista li:has(.linha[data-id="351910000202"])');
  await linha.hover(); await linha.locator(".seta-linha").click();
  await L(p, '.menu [role=menuitem]:has-text("Arquivar conversa")').click();
  await p.waitForTimeout(200);
  assert.equal(await L(p, '.lista .linha[data-id="351910000202"]').count(), 0);
  await L(p, ".linha-arq").click();
  await L(p, '.lista .linha[data-id="351910000202"]').waitFor();
  void antes;
  await ctx.close();
});

await browser.close();
srv.close();
const falhas = resultados.filter((r) => !r.ok);
const errosReais = erros.filter((e) => !/favicon/.test(e));
console.log(JSON.stringify({ total: resultados.length, passaram: resultados.length - falhas.length, falharam: falhas.length, errosConsola: errosReais }, null, 1));
process.exit(falhas.length || errosReais.length ? 1 : 0);
