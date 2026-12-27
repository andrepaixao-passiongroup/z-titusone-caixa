import { test } from "node:test";
import assert from "node:assert/strict";
import { Tradutor, escolherIdioma, icu, IDIOMAS } from "../../src/i18n.js";

test("escolha do idioma: atributo › browser › pt-PT", () => {
  assert.equal(escolherIdioma("en-GB", ["fr"]), "en");
  assert.equal(escolherIdioma(null, ["pt-BR", "en"]), "pt-BR");
  assert.equal(escolherIdioma(null, ["pt"]), "pt-PT");
  assert.equal(escolherIdioma(null, ["ja", "de-AT"]), "de");
  assert.equal(escolherIdioma(null, ["ja"]), "pt-PT");
});

test("plurais ICU", () => {
  const m = "{n, plural, one {# mensagem por ler} other {# mensagens por ler}}";
  assert.equal(icu(m, { n: 1 }, "pt-PT"), "1 mensagem por ler");
  assert.equal(icu(m, { n: 3 }, "pt-PT"), "3 mensagens por ler");
  assert.equal(icu("Olá {nome}", { nome: "Ana" }), "Olá Ana");
});

test("os 7 idiomas têm todas as chaves", () => {
  const chaves = Object.keys(IDIOMAS["pt-PT"]);
  for (const l of ["pt-BR", "en", "es", "fr", "it", "de"]) {
    const d = IDIOMAS[l] as Record<string, string>;
    const faltam = chaves.filter((k) => !d[k]);
    assert.deepEqual(faltam, [], `${l}: faltam ${faltam.join(", ")}`);
  }
});

test("glossário do WhatsApp", () => {
  const g: Record<string, [string, string, string]> = { "pt-PT": ["Escreva uma mensagem", "a escrever…", "com Z·TitusOne"], "pt-BR": ["Digite uma mensagem", "digitando…", "com Z·TitusOne"], en: ["Type a message", "typing…", "with Z·TitusOne"], es: ["Escribe un mensaje", "escribiendo…", "con Z·TitusOne"], fr: ["Tapez un message", "écrit…", "avec Z·TitusOne"], it: ["Scrivi un messaggio", "sta scrivendo…", "con Z·TitusOne"], de: ["Nachricht schreiben", "schreibt…", "mit Z·TitusOne"] };
  for (const [l, [a, b, c]] of Object.entries(g)) { const t = new Tradutor(l); assert.equal(t.t("escreva"), a); assert.equal(t.t("aEscrever"), b); assert.equal(t.t("poweredBy"), c); }
});

test("hora da lista: hoje, ontem, semana, data", () => {
  const t = new Tradutor("pt-PT");
  const agora = new Date(2026, 11, 27, 15, 0);
  assert.match(t.quandoLista(new Date(2026, 11, 27, 14, 5), agora), /14:05/);
  assert.equal(t.quandoLista(new Date(2026, 11, 26, 9, 0), agora), "Ontem");
  assert.match(t.quandoLista(new Date(2026, 11, 23, 9, 0), agora), /^[A-ZÀ-Ú]/);
  assert.equal(t.quandoLista(new Date(2026, 10, 2, 9, 0), agora), "02/11/2026");
});

test("substituir textos", () => { const t = new Tradutor("pt-PT"); t.substituir({ escreva: "Responda ao cliente" }); assert.equal(t.t("escreva"), "Responda ao cliente"); });
test("duração e bytes", () => { const t = new Tradutor("pt-PT"); assert.equal(t.duracao(67), "1:07"); assert.equal(t.bytes(248000), "242,2 KB"); });
