const http = require('http');
const {
  ensureDataFile,
  getScopeSnapshot,
  normalizeAdminConfig,
  normalizeIssueHandling,
  normalizeStudentProgress,
  normalizeTeacherAssignment,
  readState,
  setScopeSnapshot,
  writeState,
} = require('./storage');

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '127.0.0.1';

function buildEnvelope(snapshot, scopeKey) {
  return {
    snapshot,
    meta: {
      source: 'eduplay_backend',
      updatedAt: new Date().toISOString(),
      scopeKey,
    },
  };
}

function resolveScopeParts(url, req) {
  const schoolId = req.headers['x-scope-school-id'] || url.searchParams.get('schoolId');
  const classId = req.headers['x-scope-class-id'] || url.searchParams.get('classId');
  const userId = req.headers['x-scope-user-id'] || url.searchParams.get('userId');

  return { schoolId, classId, userId };
}

function resolveScopeKey(url, req) {
  const { schoolId, classId, userId } = resolveScopeParts(url, req);

  if (!schoolId && !classId && !userId) {
    return 'global';
  }

  const safe = (value) => (value ? String(value).trim().replace(/[|=:]/g, '_') : '*');
  return `school=${safe(schoolId)}|class=${safe(classId)}|user=${safe(userId)}`;
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => resolve(raw));
    req.on('error', reject);
  });
}

function parsePayload(rawText) {
  const parsed = JSON.parse(rawText || '{}');
  if (parsed && typeof parsed === 'object' && 'snapshot' in parsed) {
    return parsed.snapshot || {};
  }
  return parsed;
}

function json(res, statusCode, body) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Scope-School-Id, X-Scope-Class-Id, X-Scope-User-Id');
  res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,OPTIONS');
}

const server = http.createServer(async (req, res) => {
  setCors(res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || `${HOST}:${PORT}`}`);

  if (url.pathname === '/api/health' && req.method === 'GET') {
    json(res, 200, { ok: true, service: 'eduplay-dashboard-api' });
    return;
  }

  if (url.pathname === '/api/dashboard-actions/debug/scopes' && req.method === 'GET') {
    const state = readState();
    const scopes = Object.keys(state.scopes).sort();
    json(res, 200, {
      scopes: scopes.map((scopeKey) => ({
        scopeKey,
        updatedAt: state.scopeMeta?.[scopeKey]?.updatedAt ?? null,
      })),
      count: scopes.length,
    });
    return;
  }

  if (url.pathname === '/api/dashboard-actions/teacher-assignment') {
    const state = readState();
    const scopeKey = resolveScopeKey(url, req);
    const scopeSnapshot = getScopeSnapshot(state, scopeKey);

    if (req.method === 'GET') {
      json(res, 200, buildEnvelope(scopeSnapshot.teacherAssignment, scopeKey));
      return;
    }

    if (req.method === 'PUT') {
      try {
        const raw = await readRequestBody(req);
        const payload = parsePayload(raw);
        if (!payload || !Array.isArray(payload.lessonKeys)) {
          json(res, 400, { message: 'Invalid teacher assignment payload' });
          return;
        }

        scopeSnapshot.teacherAssignment = normalizeTeacherAssignment(payload);
        setScopeSnapshot(state, scopeKey, scopeSnapshot);
        writeState(state);
        json(res, 200, buildEnvelope(scopeSnapshot.teacherAssignment, scopeKey));
      } catch {
        json(res, 400, { message: 'Invalid JSON payload' });
      }
      return;
    }
  }

  if (url.pathname === '/api/dashboard-actions/admin-config') {
    const state = readState();
    const scopeKey = resolveScopeKey(url, req);
    const scopeSnapshot = getScopeSnapshot(state, scopeKey);

    if (req.method === 'GET') {
      json(res, 200, buildEnvelope(scopeSnapshot.adminConfig, scopeKey));
      return;
    }

    if (req.method === 'PUT') {
      try {
        const raw = await readRequestBody(req);
        const payload = parsePayload(raw);
        if (!payload || typeof payload !== 'object') {
          json(res, 400, { message: 'Invalid admin config payload' });
          return;
        }

        scopeSnapshot.adminConfig = normalizeAdminConfig(payload);
        setScopeSnapshot(state, scopeKey, scopeSnapshot);
        writeState(state);
        json(res, 200, buildEnvelope(scopeSnapshot.adminConfig, scopeKey));
      } catch {
        json(res, 400, { message: 'Invalid JSON payload' });
      }
      return;
    }
  }

  if (url.pathname === '/api/dashboard-actions/student-progress') {
    const state = readState();
    const scopeKey = resolveScopeKey(url, req);
    const scopeSnapshot = getScopeSnapshot(state, scopeKey);

    if (req.method === 'GET') {
      json(res, 200, buildEnvelope(scopeSnapshot.studentProgress, scopeKey));
      return;
    }

    if (req.method === 'PUT') {
      try {
        const raw = await readRequestBody(req);
        const payload = parsePayload(raw);
        if (!payload || !Array.isArray(payload.records)) {
          json(res, 400, { message: 'Invalid student progress payload' });
          return;
        }

        scopeSnapshot.studentProgress = normalizeStudentProgress(payload);
        setScopeSnapshot(state, scopeKey, scopeSnapshot);
        writeState(state);
        json(res, 200, buildEnvelope(scopeSnapshot.studentProgress, scopeKey));
      } catch {
        json(res, 400, { message: 'Invalid JSON payload' });
      }
      return;
    }
  }

  if (url.pathname === '/api/dashboard-actions/issue-handling') {
    const state = readState();
    const scopeKey = resolveScopeKey(url, req);
    const scopeSnapshot = getScopeSnapshot(state, scopeKey);

    if (req.method === 'GET') {
      json(res, 200, buildEnvelope(scopeSnapshot.issueHandling, scopeKey));
      return;
    }

    if (req.method === 'PUT') {
      try {
        const raw = await readRequestBody(req);
        const payload = parsePayload(raw);
        if (!payload || !Array.isArray(payload.records)) {
          json(res, 400, { message: 'Invalid issue handling payload' });
          return;
        }

        scopeSnapshot.issueHandling = normalizeIssueHandling(payload);
        setScopeSnapshot(state, scopeKey, scopeSnapshot);
        writeState(state);
        json(res, 200, buildEnvelope(scopeSnapshot.issueHandling, scopeKey));
      } catch {
        json(res, 400, { message: 'Invalid JSON payload' });
      }
      return;
    }
  }

  json(res, 404, { message: 'Not Found' });
});

server.listen(PORT, HOST, () => {
  ensureDataFile();
  console.log(`EduPlay dashboard API running at http://${HOST}:${PORT}`);
});
