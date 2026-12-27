#!/usr/bin/env bash
# Corre os testes de interface (Playwright, modo demo) numa máquina remota que já tenha o Playwright,
# numa pasta temporária, com o servidor estático só em 127.0.0.1 (desliga-se no fim) e traz as capturas.
#   HOST=utilizador@maquina PW=/caminho/playwright-core/index.mjs [CHAVE=~/.ssh/chave] bash scripts/ui-remoto.sh [pasta-das-capturas]
# Localmente (com o playwright-core instalado): npm run build && PW=playwright-core node test/ui/caixa.ui.mjs <pasta-com-caixa.js-e-pagina.html> capturas
set -euo pipefail
cd "$(dirname "$0")/.."
: "${HOST:?Defina HOST=utilizador@maquina}"; : "${PW:?Defina PW=/caminho/para/playwright-core/index.mjs}"
OPT=(-o BatchMode=yes); [ -n "${CHAVE:-}" ] && OPT+=(-i "$CHAVE" -o IdentitiesOnly=yes)
DEST="${1:-capturas}"; REMOTO="/tmp/caixa-teste"
node scripts/construir.mjs >/dev/null
ssh "${OPT[@]}" "$HOST" "rm -rf $REMOTO && mkdir -p $REMOTO/web $REMOTO/capturas"
scp -q "${OPT[@]}" dist/caixa.js test/ui/pagina.html "$HOST:$REMOTO/web/"
scp -q "${OPT[@]}" test/ui/caixa.ui.mjs "$HOST:$REMOTO/"
set +e
ssh "${OPT[@]}" "$HOST" "cd $REMOTO && PW=$PW timeout 400 node caixa.ui.mjs web capturas"
R=$?
set -e
mkdir -p "$DEST"; scp -q "${OPT[@]}" "$HOST:$REMOTO/capturas/*.png" "$DEST/" || true
ssh "${OPT[@]}" "$HOST" "rm -rf $REMOTO" || true
exit $R
