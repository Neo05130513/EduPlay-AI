#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

echo "Starting backend API on http://127.0.0.1:8787"
node "$ROOT_DIR/backend/server.js" &
BACKEND_PID=$!

cleanup() {
  kill "$BACKEND_PID" >/dev/null 2>&1 || true
}
trap cleanup EXIT

echo "Starting frontend dev server with API mode"
VITE_DASHBOARD_ACTION_STORE=api \
VITE_DASHBOARD_ACTION_API_BASE=http://127.0.0.1:8787 \
npm --prefix "$ROOT_DIR/frontend" run dev
