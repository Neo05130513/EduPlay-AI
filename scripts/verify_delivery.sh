#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
VERIFY_DATA_DIR="${TMPDIR:-/tmp}/eduplay-dashboard-verify-$$"
mkdir -p "$VERIFY_DATA_DIR"
export DASHBOARD_JSON_DATA_FILE="$VERIFY_DATA_DIR/dashboard-actions.json"
export DASHBOARD_SQLITE_DATA_FILE="$VERIFY_DATA_DIR/dashboard-actions.sqlite"

cleanup_verify_data() {
  rm -rf "$VERIFY_DATA_DIR"
}
trap cleanup_verify_data EXIT

echo "[1/6] Validate sprint scope"
python3 "$ROOT_DIR/scripts/validate_sprint_scope.py"

echo "[2/6] Audit task mapping quality"
python3 "$ROOT_DIR/scripts/audit_task_mapping_quality.py" --check

echo "[3/6] Compile-check core data scripts"
python3 -m py_compile "$ROOT_DIR/scripts/audit_task_mapping_quality.py"
python3 -m py_compile "$ROOT_DIR/scripts/refine_elementary_math.py"
python3 -m py_compile "$ROOT_DIR/scripts/refine_elementary_chinese.py"
python3 -m py_compile "$ROOT_DIR/scripts/build_task_mapping_layer.py"

echo "[4/6] Build frontend"
npm --prefix "$ROOT_DIR/frontend" run build

echo "[5/6] Smoke test dashboard backend API"
node "$ROOT_DIR/backend/server.js" >/tmp/eduplay_dashboard_api_verify.log 2>&1 &
API_PID=$!
cleanup() {
  kill "$API_PID" >/dev/null 2>&1 || true
  wait "$API_PID" >/dev/null 2>&1 || true
  cleanup_verify_data
}
trap cleanup EXIT
sleep 1

curl -fsS "http://127.0.0.1:8787/api/health" >/dev/null
curl -fsS -X PUT "http://127.0.0.1:8787/api/dashboard-actions/teacher-assignment?schoolId=verify_school&classId=verify_class&userId=verify_user" \
  -H "Content-Type: application/json" \
  -d '{"snapshot":{"lessonKeys":["验证课次"],"lastPublishedAt":"2026-04-10 22:00:00"}}' >/dev/null
curl -fsS "http://127.0.0.1:8787/api/dashboard-actions/teacher-assignment?schoolId=verify_school&classId=verify_class&userId=verify_user" >/dev/null
curl -fsS -X PUT "http://127.0.0.1:8787/api/dashboard-actions/admin-config" \
  -H "Content-Type: application/json" \
  -H "X-Scope-School-Id: verify_school" \
  -H "X-Scope-Class-Id: verify_class" \
  -H "X-Scope-User-Id: verify_admin" \
  -d '{"snapshot":{"action":"验证配置动作","lastAppliedAt":"2026-04-10 22:05:00"}}' >/dev/null
curl -fsS "http://127.0.0.1:8787/api/dashboard-actions/debug/scopes" >/dev/null
DRY_RUN=1 node "$ROOT_DIR/backend/cleanup_scopes.js" >/dev/null
OUT_FILE=/tmp/eduplay_dashboard_export.json node "$ROOT_DIR/backend/export_scopes.js" >/dev/null
SMOKE_SCOPE_KEY=smoke_json_provider node "$ROOT_DIR/backend/smoke_storage.js" >/dev/null
DASHBOARD_STORAGE_PROVIDER=sqlite SMOKE_SCOPE_KEY=smoke_sqlite_provider node "$ROOT_DIR/backend/smoke_storage.js" >/dev/null

echo "[6/6] Delivery verification complete"
