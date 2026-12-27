<?php
// Exemplo: o endpoint que emite a sessão de incorporação da Caixa Z·TitusOne (PHP 8 + cURL).
// O token da conta (zt2_… com embed:create) fica SÓ no servidor (variável de ambiente). O browser recebe um token curto (zte_…).
declare(strict_types=1);
session_start();
header('Content-Type: application/json');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }

// 1) O SEU login (exemplo). Troque pelo da sua aplicação.
$u = $_SESSION['utilizador'] ?? ['id' => 'u-42', 'nome' => 'Ana Silva', 'papel' => 'agent'];
if (!$u) { http_response_code(401); echo json_encode(['error' => 'Entre primeiro.']); exit; }

$api = getenv('ZT_API') ?: 'https://z.titusone.pt';
$corpo = [
  'instanceId' => getenv('ZT_INSTANCIA'),
  'origins'    => [getenv('ORIGEM') ?: 'https://crm.exemplo.pt'],
  'agent'      => ['id' => $u['id'], 'name' => $u['nome'], 'role' => $u['papel']],
  'scopes'     => ['messages:read','messages:send','messages:manage','contacts:read','media:read','media:write','crm:read','crm:write','events:read'],
  'chatFilter' => ['assignee' => $u['papel'] === 'agent' ? 'me-or-unassigned' : 'all'],
  'ttlSeconds' => 900,
];
$ch = curl_init("$api/v2/embed-sessions");
curl_setopt_array($ch, [
  CURLOPT_POST => true,
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . getenv('ZT_TOKEN'), 'Content-Type: application/json'],
  CURLOPT_POSTFIELDS => json_encode($corpo),
  CURLOPT_TIMEOUT => 10,
]);
$resp = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);
$r = json_decode((string)$resp, true) ?: [];
if ($status !== 201 && $status !== 200) { http_response_code(502); echo json_encode(['error' => 'A Z·TitusOne recusou a sessão.', 'code' => $r['code'] ?? null]); exit; }
echo json_encode(['token' => $r['token'], 'expiresAt' => $r['expiresAt'], 'sessionId' => $r['sessionId'], 'instanceId' => $r['instanceId'], 'agent' => $r['agent']]);
