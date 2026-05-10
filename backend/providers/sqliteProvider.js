const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const DATA_FILE = process.env.DASHBOARD_SQLITE_DATA_FILE
  ? path.resolve(process.env.DASHBOARD_SQLITE_DATA_FILE)
  : path.join(path.resolve(__dirname, '..', 'data'), 'dashboard-actions.sqlite');
const DATA_DIR = path.dirname(DATA_FILE);

function createDefaultSnapshot() {
  return {
    teacherAssignment: {
      lessonKeys: [],
      lastPublishedAt: null,
    },
    studentProgress: {
      records: [],
    },
    issueHandling: {
      records: [],
    },
    adminConfig: {
      action: null,
      lastAppliedAt: null,
    },
  };
}

function listTableColumns(tableName) {
  const raw = execFileSync('sqlite3', ['-json', DATA_FILE, `PRAGMA table_info(${tableName});`], {
    encoding: 'utf-8',
  }).trim();
  const rows = raw ? JSON.parse(raw) : [];
  return new Set(rows.map((row) => row.name).filter((name) => typeof name === 'string'));
}

function addColumnIfMissing(tableName, columnName, columnSql) {
  const columns = listTableColumns(tableName);
  if (columns.has(columnName)) return;
  execFileSync('sqlite3', [DATA_FILE, `ALTER TABLE ${tableName} ADD COLUMN ${columnSql};`], {
    encoding: 'utf-8',
  });
}

function ensureDataFile() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  execFileSync(
    'sqlite3',
    [
      DATA_FILE,
      `CREATE TABLE IF NOT EXISTS dashboard_scope (
        scope_key TEXT PRIMARY KEY,
        teacher_assignment_json TEXT NOT NULL,
        student_progress_json TEXT NOT NULL DEFAULT '{"records":[]}',
        issue_handling_json TEXT NOT NULL DEFAULT '{"records":[]}',
        admin_config_json TEXT NOT NULL,
        updated_at TEXT
      );`,
    ],
    { encoding: 'utf-8' }
  );

  addColumnIfMissing('dashboard_scope', 'student_progress_json', `student_progress_json TEXT NOT NULL DEFAULT '{"records":[]}'`);
  addColumnIfMissing('dashboard_scope', 'issue_handling_json', `issue_handling_json TEXT NOT NULL DEFAULT '{"records":[]}'`);
}

function normalizeTeacherAssignment(raw) {
  return {
    lessonKeys: Array.isArray(raw?.lessonKeys) ? raw.lessonKeys.filter((item) => typeof item === 'string') : [],
    lastPublishedAt:
      typeof raw?.lastPublishedAt === 'string' || raw?.lastPublishedAt === null ? raw.lastPublishedAt : null,
  };
}

function normalizeAdminConfig(raw) {
  return {
    action: typeof raw?.action === 'string' || raw?.action === null ? raw.action : null,
    lastAppliedAt:
      typeof raw?.lastAppliedAt === 'string' || raw?.lastAppliedAt === null ? raw.lastAppliedAt : null,
  };
}

function normalizeStudentProgress(raw) {
  return {
    records: Array.isArray(raw?.records)
      ? raw.records
          .filter((item) => item && typeof item.lessonKey === 'string')
          .map((item) => ({
            lessonKey: item.lessonKey,
            lessonTitle: typeof item.lessonTitle === 'string' ? item.lessonTitle : '',
            subject: typeof item.subject === 'string' ? item.subject : '',
            status:
              item.status === 'not_started' || item.status === 'in_progress' || item.status === 'completed'
                ? item.status
                : 'not_started',
            completedStages: Number.isFinite(item.completedStages) ? Math.max(0, Number(item.completedStages)) : 0,
            updatedAt:
              typeof item.updatedAt === 'string' || item.updatedAt === null ? item.updatedAt ?? null : null,
            gameScore: Number.isFinite(item.gameScore) ? Math.max(0, Number(item.gameScore)) : undefined,
            gameRank:
              typeof item.gameRank === 'string' || item.gameRank === null ? item.gameRank ?? null : undefined,
            gameCompletedAt:
              typeof item.gameCompletedAt === 'string' || item.gameCompletedAt === null
                ? item.gameCompletedAt ?? null
                : undefined,
            gameKnowledgeBadges: Array.isArray(item.gameKnowledgeBadges)
              ? item.gameKnowledgeBadges.filter((badge) => typeof badge === 'string')
              : undefined,
            gameMistakeTraps: Array.isArray(item.gameMistakeTraps)
              ? item.gameMistakeTraps.filter((trap) => typeof trap === 'string')
              : undefined,
            gameRepairedTraps: Array.isArray(item.gameRepairedTraps)
              ? item.gameRepairedTraps.filter((trap) => typeof trap === 'string')
              : undefined,
            gameEnergyLeft: Number.isFinite(item.gameEnergyLeft) ? Math.max(0, Number(item.gameEnergyLeft)) : undefined,
            gameComboBest: Number.isFinite(item.gameComboBest) ? Math.max(0, Number(item.gameComboBest)) : undefined,
            gameLevelCount: Number.isFinite(item.gameLevelCount) ? Math.max(0, Number(item.gameLevelCount)) : undefined,
          }))
      : [],
  };
}

function normalizeIssueHandling(raw) {
  return {
    records: Array.isArray(raw?.records)
      ? raw.records
          .filter((item) => item && typeof item.itemKey === 'string')
          .map((item) => ({
            itemKey: item.itemKey,
            status:
              item.status === 'pending'
              || item.status === 'in_progress'
              || item.status === 'resolved'
              || item.status === 'reopened'
                ? item.status
                : 'pending',
            owner: typeof item.owner === 'string' || item.owner === null ? item.owner ?? null : null,
            note: typeof item.note === 'string' || item.note === null ? item.note ?? null : null,
            updatedAt:
              typeof item.updatedAt === 'string' || item.updatedAt === null ? item.updatedAt ?? null : null,
            resolvedAt:
              typeof item.resolvedAt === 'string' || item.resolvedAt === null ? item.resolvedAt ?? null : null,
            reopenedAt:
              typeof item.reopenedAt === 'string' || item.reopenedAt === null ? item.reopenedAt ?? null : null,
            reopenCount: Number.isFinite(item.reopenCount) ? Math.max(0, Number(item.reopenCount)) : 0,
          }))
      : [],
  };
}

function escapeSqlString(value) {
  return String(value).replace(/'/g, "''");
}

function readState() {
  ensureDataFile();
  const raw = execFileSync(
    'sqlite3',
    [
      '-json',
      DATA_FILE,
      'SELECT scope_key, teacher_assignment_json, student_progress_json, issue_handling_json, admin_config_json, updated_at FROM dashboard_scope ORDER BY scope_key;',
    ],
    { encoding: 'utf-8' }
  ).trim();

  const rows = raw ? JSON.parse(raw) : [];
  const state = {
    version: 2,
    scopes: {},
    scopeMeta: {},
  };

  for (const row of rows) {
    state.scopes[row.scope_key] = {
      teacherAssignment: normalizeTeacherAssignment(JSON.parse(row.teacher_assignment_json || '{}')),
      studentProgress: normalizeStudentProgress(JSON.parse(row.student_progress_json || '{"records":[]}')),
      issueHandling: normalizeIssueHandling(JSON.parse(row.issue_handling_json || '{"records":[]}')),
      adminConfig: normalizeAdminConfig(JSON.parse(row.admin_config_json || '{}')),
    };
    state.scopeMeta[row.scope_key] = {
      updatedAt: typeof row.updated_at === 'string' || row.updated_at === null ? row.updated_at : null,
    };
  }

  if (!state.scopes.global) {
    state.scopes.global = createDefaultSnapshot();
    state.scopeMeta.global = { updatedAt: null };
  }

  return state;
}

function writeState(state) {
  ensureDataFile();
  const statements = ['BEGIN TRANSACTION;', 'DELETE FROM dashboard_scope;'];

  for (const [scopeKey, snapshot] of Object.entries(state.scopes || {})) {
    const teacherAssignment = JSON.stringify(normalizeTeacherAssignment(snapshot.teacherAssignment));
    const studentProgress = JSON.stringify(normalizeStudentProgress(snapshot.studentProgress));
    const issueHandling = JSON.stringify(normalizeIssueHandling(snapshot.issueHandling));
    const adminConfig = JSON.stringify(normalizeAdminConfig(snapshot.adminConfig));
    const updatedAt = state.scopeMeta?.[scopeKey]?.updatedAt ?? null;
    statements.push(
      `INSERT INTO dashboard_scope (scope_key, teacher_assignment_json, student_progress_json, issue_handling_json, admin_config_json, updated_at) VALUES ('${escapeSqlString(
        scopeKey
      )}', '${escapeSqlString(teacherAssignment)}', '${escapeSqlString(studentProgress)}', '${escapeSqlString(issueHandling)}', '${escapeSqlString(adminConfig)}', ${
        updatedAt === null ? 'NULL' : `'${escapeSqlString(updatedAt)}'`
      });`
    );
  }

  statements.push('COMMIT;');
  execFileSync('sqlite3', [DATA_FILE, statements.join(' ')], { encoding: 'utf-8' });
}

module.exports = {
  DATA_FILE,
  createDefaultSnapshot,
  ensureDataFile,
  normalizeAdminConfig,
  normalizeIssueHandling,
  normalizeStudentProgress,
  normalizeTeacherAssignment,
  readState,
  writeState,
};
