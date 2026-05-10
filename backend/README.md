# EduPlay Dashboard API (Minimal)

This backend provides minimal APIs for teacher/admin dashboard action persistence.

## Storage Provider

- `DASHBOARD_STORAGE_PROVIDER=json` (default)
- `DASHBOARD_STORAGE_PROVIDER=sqlite` (minimal SQLite provider available)

Current implementations:

- `backend/providers/jsonProvider.js`
- `backend/providers/sqliteProvider.js`

Provider smoke test:

```bash
SMOKE_SCOPE_KEY=smoke_json_provider node backend/smoke_storage.js
DASHBOARD_STORAGE_PROVIDER=sqlite SMOKE_SCOPE_KEY=smoke_sqlite_provider node backend/smoke_storage.js
```

## Run

```bash
node backend/server.js
```

Default address: `http://127.0.0.1:8787`

## Endpoints

- `GET /api/health`
- `GET /api/dashboard-actions/teacher-assignment`
- `PUT /api/dashboard-actions/teacher-assignment`
- `GET /api/dashboard-actions/student-progress`
- `PUT /api/dashboard-actions/student-progress`
- `GET /api/dashboard-actions/issue-handling`
- `PUT /api/dashboard-actions/issue-handling`
- `GET /api/dashboard-actions/admin-config`
- `PUT /api/dashboard-actions/admin-config`
- `GET /api/dashboard-actions/debug/scopes`

Scope partition query params (optional):

- `schoolId`
- `classId`
- `userId`

Example:

`/api/dashboard-actions/teacher-assignment?schoolId=s1&classId=c1&userId=u1`

Scope partition headers are also supported:

- `X-Scope-School-Id`
- `X-Scope-Class-Id`
- `X-Scope-User-Id`

Debug endpoint:

- `GET /api/dashboard-actions/debug/scopes`

Cleanup utility:

```bash
DRY_RUN=1 node backend/cleanup_scopes.js
```

Default keeps `global`. You can override with `KEEP_SCOPE=...`.

Export utility:

```bash
node backend/export_scopes.js
```

Optional output path:

```bash
OUT_FILE=/tmp/dashboard-actions-export.json node backend/export_scopes.js
```

## Frontend Integration

Set in `frontend/.env.local`:

```bash
VITE_DASHBOARD_ACTION_STORE=api
VITE_DASHBOARD_ACTION_API_BASE=http://127.0.0.1:8787
VITE_DASHBOARD_SCOPE_SCHOOL_ID=school_demo
VITE_DASHBOARD_SCOPE_CLASS_ID=class_2_1
VITE_DASHBOARD_SCOPE_USER_ID=teacher_001
```

If API is unavailable, frontend store falls back to local storage automatically.

## One-command local stack

```bash
scripts/run_dev_stack.sh
```

This starts backend + frontend together with API mode enabled.
