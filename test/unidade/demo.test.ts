import { test } from "node:test";
import assert from "node:assert/strict";
import { ApiDemo } from "../../src/demo.js";
import { pesquisarEmojis } from "../../src/emojis.js";

test("a demonstração tem dados fictícios e os tipos de mensagem todos", async () => {
  const api = new ApiDemo();
  await api.iniciar();
  const p = await api.conversas({});
  assert.ok(p.items.length >= 10);
  const tipos = new Set<string>();
  for (const c of p.items) for (const m of (await api.mensagens(c.id)).items) tipos.add(m.type);
  for (const t of ["text", "image", "video", "voice", "document", "location", "contact", "poll", "interactive", "button_reply", "system", "note"]) assert.ok(tipos.has(t), `falta ${t}`);
  assert.ok(p.items.some((c) => c.optedOut));
  await api.terminar();
});

test("enviar na demonstração gera vistos e resposta", async () => {
  const api = new ApiDemo(); await api.iniciar();
  const ev: string[] = [];
  const fechar = api.eventos((e) => ev.push(e.type), () => undefined);
  await api.enviar({ to: "351910000101", type: "text", text: "Olá?" }, "k1");
  await new Promise((r) => setTimeout(r, 2700));
  assert.ok(ev.includes("message.sent")); assert.ok(ev.includes("message.status"));
  fechar(); await api.terminar();
});

test("opt-out bloqueia o envio", async () => {
  const api = new ApiDemo(); await api.iniciar();
  await assert.rejects(api.enviar({ to: "351910000205", type: "text", text: "x" }, "k"), (e: { code: string }) => e.code === "OPTED_OUT");
  await api.terminar();
});

test("pesquisa de emojis em pt e en", () => {
  assert.ok(pesquisarEmojis("coracao").some((e) => e.e === "❤️"));
  assert.ok(pesquisarEmojis("heart").some((e) => e.e === "❤️"));
  assert.ok(pesquisarEmojis("obrigado").some((e) => e.e === "🙏"));
});
