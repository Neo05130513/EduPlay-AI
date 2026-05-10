const fs = require('fs');
const path = require('path');

const DATA_FILE = process.env.DASHBOARD_JSON_DATA_FILE
  ? path.resolve(process.env.DASHBOARD_JSON_DATA_FILE)
  : path.join(path.resolve(__dirname, '..', 'data'), 'dashboard-actions.json');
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

const defaultState = {
  version: 2,
  scopes: {
    global: createDefaultSnapshot(),
  },
  scopeMeta: {
    global: {
      updatedAt: null,
    },
  },
};

function ensureDataFile() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultState, null, 2), 'utf-8');
  }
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

function normalizeSnapshot(raw) {
  return {
    teacherAssignment: normalizeTeacherAssignment(raw?.teacherAssignment),
    studentProgress: normalizeStudentProgress(raw?.studentProgress),
    issueHandling: normalizeIssueHandling(raw?.issueHandling),
    adminConfig: normalizeAdminConfig(raw?.adminConfig),
  };
}

function normalizeState(raw) {
  if (raw && raw.scopes && typeof raw.scopes === 'object') {
    const scopes = {};
    const scopeMeta = {};
    for (const [scopeKey, snapshot] of Object.entries(raw.scopes)) {
      scopes[scopeKey] = normalizeSnapshot(snapshot);
      scopeMeta[scopeKey] = {
        updatedAt:
          typeof raw?.scopeMeta?.[scopeKey]?.updatedAt === 'string' || raw?.scopeMeta?.[scopeKey]?.updatedAt === null
            ? raw.scopeMeta[scopeKey].updatedAt
            : null,
      };
    }
    if (!scopes.global) {
      scopes.global = createDefaultSnapshot();
    }
    if (!scopeMeta.global) {
      scopeMeta.global = { updatedAt: null };
    }
    return {
      version: 2,
      scopes,
      scopeMeta,
    };
  }

  if (raw && (raw.teacherAssignment || raw.studentProgress || raw.issueHandling || raw.adminConfig)) {
    return {
      version: 2,
      scopes: {
        global: {
          teacherAssignment: normalizeTeacherAssignment(raw.teacherAssignment),
          studentProgress: normalizeStudentProgress(raw.studentProgress),
          issueHandling: normalizeIssueHandling(raw.issueHandling),
          adminConfig: normalizeAdminConfig(raw.adminConfig),
        },
      },
      scopeMeta: {
        global: {
          updatedAt: null,
        },
      },
    };
  }

  return { ...defaultState };
}

function readState() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return normalizeState(parsed);
  } catch {
    return normalizeState(null);
  }
}

function writeState(state) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

module.exports = {
  DATA_FILE,
  createDefaultSnapshot,
  ensureDataFile,
  normalizeAdminConfig,
  normalizeIssueHandling,
  normalizeSnapshot,
  normalizeStudentProgress,
  normalizeState,
  normalizeTeacherAssignment,
  readState,
  writeState,
};
