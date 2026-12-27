"""Exemplo: o endpoint que emite a sessão de incorporação da Caixa Z·TitusOne (Python 3.10+ e Flask).

O token da conta (zt2_… com embed:create) fica SÓ no servidor. O browser recebe um token curto (zte_…).
    pip install flask
    ZT_TOKEN=zt2_… ZT_INSTANCIA=… ORIGEM=http://localhost:5000 flask --app app run
"""
import json
import os
import urllib.error
import urllib.request

from flask import Flask, jsonify, send_from_directory

API = os.environ.get("ZT_API", "https://z.titusone.pt")
app = Flask(__name__)


def utilizador_autenticado():
    """O SEU login (exemplo). Troque pelo da sua aplicação (flask_login, sessão, JWT…)."""
    return {"id": "u-42", "nome": "Ana Silva", "papel": "agent"}


@app.post("/api/zt-sessao")
def sessao():
    u = utilizador_autenticado()
    if not u:
        return jsonify(error="Entre primeiro."), 401
    corpo = {
        "instanceId": os.environ["ZT_INSTANCIA"],
        "origins": [os.environ.get("ORIGEM", "http://localhost:5000")],
        "agent": {"id": u["id"], "name": u["nome"], "role": u["papel"]},
        "scopes": ["messages:read", "messages:send", "messages:manage", "contacts:read", "media:read", "media:write", "crm:read", "crm:write", "events:read"],
        "chatFilter": {"assignee": "me-or-unassigned" if u["papel"] == "agent" else "all"},
        "ttlSeconds": 900,
    }
    pedido = urllib.request.Request(f"{API}/v2/embed-sessions", data=json.dumps(corpo).encode(), method="POST",
                                    headers={"Authorization": f"Bearer {os.environ['ZT_TOKEN']}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(pedido, timeout=10) as r:
            s = json.load(r)
    except urllib.error.HTTPError as e:
        return jsonify(error="A Z·TitusOne recusou a sessão.", code=json.loads(e.read() or b"{}").get("code")), 502
    resp = jsonify(token=s["token"], expiresAt=s["expiresAt"], sessionId=s["sessionId"], instanceId=s["instanceId"], agent=s.get("agent"))
    resp.headers["Cache-Control"] = "no-store"
    return resp


@app.get("/")
def inicio():
    return send_from_directory("static", "index.html")
