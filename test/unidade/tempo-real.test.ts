import { test } from "node:test";
import assert from "node:assert/strict";
import { analisarSSE, esperaReligar, TempoReal } from "../../src/tempo-real.js";
import type { Evento } from "../../src/tipos.js";

test("analisa blocos SSE, batimentos e restos", () => {
  const r = analisarSSE(`: ligado\n\nid: 5\nevent: message.received\ndata: {"a":1}\n\nid: 6\nevent: x\ndata: {"b"`);
  assert.equal(r.eventos.length, 1); assert.equal(r.eventos[0].id, "5"); assert.equal(r.eventos[0].event, "message.received");
  assert.equal(r.eventos[0].data, '{"a":1}'); assert.equal(r.batimento, true); assert.ok(r.resto.startsWith("id: 6"));
});

test("espera crescente com teto de 30 s", () => {
  assert.equal(esperaReligar(0, () => 1), 1000);
  assert.equal(esperaReligar(3, () => 1), 8000);
  assert.equal(esperaReligar(10, () => 1), 30000);
  assert.ok(esperaReligar(2, () => 0) >= 2000);
});

function fluxo(partes: string[], fechar = true): Response {
  const enc = new TextEncoder();
  return new Response(new ReadableStream({ start(c) { for (const p of partes) c.enqueue(enc.encode(p)); if (fechar) c.close(); } }), { status: 200, headers: { "content-type": "text/event-stream" } });
}

test("volta a ligar com Last-Event-ID e não repete eventos", async () => {
  const cabecalhos: Record<string, string>[] = [];
  let n = 0;
  const f = (async (_u: string, init: RequestInit) => {
    cabecalhos.push(init.headers as Record<string, string>);
    n++;
    if (n === 1) return fluxo([`id: 1\nevent: message.received\ndata: {"sequence":1,"type":"message.received","data":{"messageId":"A"}}\n\n`, `id: 2\nevent: message.status\ndata: {"sequence":2,"data":{"ids":["A"]}}\n\n`]);
    return fluxo([`id: 2\nevent: message.status\ndata: {"sequence":2}\n\n`, `id: 3\nevent: chat.updated\ndata: {"sequence":3,"data":{"chatId":"X"}}\n\n`], false);
  }) as unknown as typeof fetch;
  const recebidos: Evento[] = [];
  let guardado = 0;
  const tr = new TempoReal({ urlFluxo: () => "https://api/stream", token: async () => "zte_t", aoEvento: (e) => recebidos.push(e), aoEstado: () => undefined, fetch: f, guardar: { obter: () => 0, definir: (x) => { guardado = x; } } });
  tr.iniciar();
  await new Promise((r) => setTimeout(r, 1800));
  tr.parar();
  assert.deepEqual(recebidos.map((e) => e.sequence), [1, 2, 3]);
  assert.equal(recebidos[0].data.messageId, "A");
  assert.equal(cabecalhos[0]["Last-Event-ID"], undefined);
  assert.equal(cabecalhos[1]["Last-Event-ID"], "2");
  assert.equal(cabecalhos[1].Authorization, "Bearer zte_t");
  assert.equal(guardado, 3);
});

test("410 CURSOR_EXPIRED: reconcilia e liga sem cursor", async () => {
  const pedidos: Record<string, string>[] = [];
  let reconciliou = 0;
  const f = (async (_u: string, init: RequestInit) => {
    pedidos.push(init.headers as Record<string, string>);
    if (pedidos.length === 1) return new Response(JSON.stringify({ code: "CURSOR_EXPIRED" }), { status: 410 });
    return fluxo([": heartbeat\n\n"], false);
  }) as unknown as typeof fetch;
  const tr = new TempoReal({ urlFluxo: () => "https://api/stream", token: async () => "t", aoEvento: () => undefined, aoEstado: () => undefined, fetch: f, reconciliar: async () => { reconciliou++; }, guardar: { obter: () => 999, definir: () => undefined } });
  tr.iniciar();
  await new Promise((r) => setTimeout(r, 300));
  tr.parar();
  assert.equal(pedidos[0]["Last-Event-ID"], "999");
  assert.equal(reconciliou, 1);
  assert.equal(pedidos[1]["Last-Event-ID"], undefined);
});

test("sem nada durante o silêncio máximo, volta a ligar", async () => {
  let n = 0;
  const f = (async (_u: string, init: RequestInit) => { n++; return new Response(new ReadableStream({ start(c) { init.signal?.addEventListener("abort", () => c.error(new Error("abort"))); } }), { status: 200 }); }) as unknown as typeof fetch;
  const tr = new TempoReal({ urlFluxo: () => "u", token: async () => "t", aoEvento: () => undefined, aoEstado: () => undefined, fetch: f, silencioMaximoMs: 150 });
  tr.iniciar();
  await new Promise((r) => setTimeout(r, 1500));
  tr.parar();
  assert.ok(n >= 2, `ligações: ${n}`);
});
