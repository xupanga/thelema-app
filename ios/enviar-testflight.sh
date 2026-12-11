#!/usr/bin/env bash
# Manda o app do iPhone para o TestFlight: monta app/www com o site do último commit,
# copia app/ (sem android/ e node_modules/) para o repositório privado xupanga/thelema-app
# e empurra para o ramo main. O GitHub Actions (Mac) compila, assina e envia (ios/github/ios-testflight.yml).
# Uso (dentro de app/): bash ios/enviar-testflight.sh "mensagem"
set -euo pipefail
APP="$(cd "$(dirname "$0")/.." && pwd)"
DEST="${THELEMA_APP_CLONE:-$HOME/Documents/Trabalhos/Thelema-app/thelema-app}"
MSG="${1:-Atualiza o app}"
cd "$APP" && node scripts/monta-site.mjs
if [ ! -d "$DEST/.git" ]; then git clone https://github.com/xupanga/thelema-app.git "$DEST"; fi
cd "$DEST"
git rm -rq --ignore-unmatch . >/dev/null 2>&1 || true
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
tar -C "$APP" --exclude=./node_modules --exclude=./android --exclude=./assets \
    --exclude=./ios/App/App/public --exclude=./ios/App/CapApp-SPM/symlinks -cf - . | tar -xf -
mkdir -p .github/workflows && cp ios/github/ios-testflight.yml .github/workflows/
# www/ vai junto (no thelema-brasil ela é gerada e fica fora do git)
sed -i '/^www\/$/d' .gitignore
git config user.name >/dev/null || git config user.name "$(git -C "$APP" config user.name)"
git config user.email >/dev/null || git config user.email "$(git -C "$APP" config user.email)"
git add -A
if git diff --cached --quiet; then echo "nada mudou"; exit 0; fi
git commit -qm "$MSG"
git push -q origin HEAD:main
echo "enviado: $(git rev-parse --short HEAD)"
