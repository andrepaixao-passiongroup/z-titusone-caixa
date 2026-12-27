import { test } from "node:test";
import assert from "node:assert/strict";
import { formatar, formatarLinha, textoSimples, soEmojis, escapar } from "../../src/formatar.js";

test("escapa HTML vindo da mensagem", () => {
  const h = formatar('<img src=x onerror="alert(1)"> <script>alert(1)</script>');
  assert.ok(!h.includes("<img"));
  assert.ok(!h.includes("<script"));
  assert.ok(h.includes("&lt;script&gt;"));
});

test("negrito, itálico, riscado e mono", () => {
  assert.equal(formatarLinha("*olá*"), "<strong>olá</strong>");
  assert.equal(formatarLinha("_itálico_"), "<em>itálico</em>");
  assert.equal(formatarLinha("~riscado~"), "<s>riscado</s>");
  assert.equal(formatarLinha("`a*b*c`"), "<code>a*b*c</code>");
  assert.equal(formatarLinha("um *dois* três"), "um <strong>dois</strong> três");
});

test("marcas encaixadas", () => {
  assert.equal(formatarLinha("*_ambos_*"), "<strong><em>ambos</em></strong>");
});

test("não formata a meio de palavras nem com espaços junto às marcas", () => {
  assert.equal(formatarLinha("a*b*c"), "a*b*c");
  assert.equal(formatarLinha("* não *"), "* não *");
  assert.equal(formatarLinha("2*3*4"), "2*3*4");
  assert.equal(formatarLinha("snake_case_nome"), "snake_case_nome");
});

test("bloco de código sem formatação lá dentro", () => {
  const h = formatar("antes\n```\n*nada* <b>\n```\ndepois");
  assert.ok(h.includes("<pre><code>*nada* &lt;b&gt;</code></pre>"));
});

test("listas e citação", () => {
  assert.equal(formatar("- um\n- dois"), "<ul><li>um</li><li>dois</li></ul>");
  assert.equal(formatar("1. um\n2. dois"), "<ol><li>um</li><li>dois</li></ol>");
  assert.equal(formatar("> citado"), "<blockquote>citado</blockquote>");
});

test("ligações só com esquemas seguros e com noopener", () => {
  const h = formatarLinha("veja https://exemplo.pt/a_b?x=1&y=2.");
  assert.ok(h.includes('href="https://exemplo.pt/a_b?x=1&amp;y=2"'));
  assert.ok(h.includes('rel="noopener noreferrer"'));
  assert.ok(h.endsWith("</a>."));
  assert.ok(!formatarLinha("javascript:alert(1)").includes("<a"));
  assert.ok(formatarLinha("www.exemplo.pt").includes('href="https://www.exemplo.pt/"'));
  assert.ok(formatarLinha("mailto:ola@exemplo.pt").includes('href="mailto:ola@exemplo.pt"'));
});

test("aspas no URL não partem o atributo", () => {
  const h = formatarLinha('https://exemplo.pt/"onmouseover="x');
  assert.ok(h.startsWith('<a href="https://exemplo.pt/" '));
  assert.ok(h.endsWith('</a>"onmouseover="x'), "o resto fica como texto, fora do atributo");
});

test("menções conhecidas", () => {
  assert.equal(formatarLinha("olá @351910000101", { mencoes: { "351910000101": "Marta" } }), 'olá <span class="mencao">@Marta</span>');
});

test("quebras de linha", () => { assert.equal(formatar("a\nb"), "a<br>b"); });
test("texto simples para pré-visualização", () => { assert.equal(textoSimples("*olá*\n  mundo"), "olá mundo"); assert.equal(textoSimples("x".repeat(10), 5), "xxxx…"); });
test("só emojis", () => { assert.equal(soEmojis("😂"), 1); assert.equal(soEmojis("👍❤️"), 2); assert.equal(soEmojis("olá 😂"), 0); assert.equal(soEmojis("🇵🇹"), 1); });
test("escapar", () => { assert.equal(escapar("a<b>&"), "a&lt;b&gt;&amp;"); });
