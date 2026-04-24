#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(dirname "$SCRIPT_DIR")"

BACKEND_SRC="$REPO_ROOT/backend"
WEB_SRC="$REPO_ROOT/web"
BACKEND_DST="$SCRIPT_DIR/app-backend"
WEB_DST="$SCRIPT_DIR/app-web"

mkdir -p "$BACKEND_DST" "$WEB_DST"

# Backend runtime files for docker build context.
cp "$BACKEND_SRC/main.py" "$BACKEND_DST/main.py"
cp "$BACKEND_SRC/requirements.txt" "$BACKEND_DST/requirements.txt"
if [ -f "$BACKEND_SRC/.env" ]; then
  cp "$BACKEND_SRC/.env" "$BACKEND_DST/.env"
  echo "Copied backend/.env into livekit/app-backend/.env (local only, git-ignored)."
else
  cp "$BACKEND_SRC/.env.example" "$BACKEND_DST/.env"
  echo "backend/.env not found; copied .env.example as app-backend/.env."
fi

# Web app files for docker build context.
rsync -av --delete \
  --filter "P Dockerfile" \
  --filter "P .gitignore" \
  --exclude "node_modules" \
  --exclude "dist" \
  --exclude ".env" \
  "$WEB_SRC/" "$WEB_DST/"

echo "Prepared docker contexts:"
echo "  - $BACKEND_DST"
echo "  - $WEB_DST"
echo "Next: rsync '$SCRIPT_DIR/' to server and run docker compose with .env.tls"
