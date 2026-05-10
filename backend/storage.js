const jsonProvider = require('./providers/jsonProvider');
const sqliteProvider = require('./providers/sqliteProvider');

function resolveProviderName() {
  return process.env.DASHBOARD_STORAGE_PROVIDER === 'sqlite' ? 'sqlite' : 'json';
}

function getProvider() {
  return resolveProviderName() === 'sqlite' ? sqliteProvider : jsonProvider;
}

function createDefaultSnapshot() {
  return getProvider().createDefaultSnapshot();
}

function ensureDataFile() {
  return getProvider().ensureDataFile();
}

function normalizeTeacherAssignment(raw) {
  return getProvider().normalizeTeacherAssignment(raw);
}

function normalizeAdminConfig(raw) {
  return getProvider().normalizeAdminConfig(raw);
}

function normalizeStudentProgress(raw) {
  return getProvider().normalizeStudentProgress(raw);
}

function normalizeIssueHandling(raw) {
  return getProvider().normalizeIssueHandling(raw);
}

function readState() {
  return getProvider().readState();
}

function writeState(state) {
  return getProvider().writeState(state);
}

function getScopeSnapshot(state, scopeKey) {
  return state.scopes[scopeKey] || createDefaultSnapshot();
}

function ensureScopeMeta(state, scopeKey) {
  if (!state.scopeMeta) {
    state.scopeMeta = {};
  }
  if (!state.scopeMeta[scopeKey]) {
    state.scopeMeta[scopeKey] = { updatedAt: null };
  }
}

function setScopeSnapshot(state, scopeKey, snapshot) {
  const normalized = {
    teacherAssignment: normalizeTeacherAssignment(snapshot?.teacherAssignment),
    studentProgress: normalizeStudentProgress(snapshot?.studentProgress),
    issueHandling: normalizeIssueHandling(snapshot?.issueHandling),
    adminConfig: normalizeAdminConfig(snapshot?.adminConfig),
  };
  state.scopes[scopeKey] = normalized;
  ensureScopeMeta(state, scopeKey);
  state.scopeMeta[scopeKey].updatedAt = new Date().toISOString();
}

module.exports = {
  get DATA_FILE() {
    return getProvider().DATA_FILE;
  },
  createDefaultSnapshot,
  ensureDataFile,
  getScopeSnapshot,
  normalizeAdminConfig,
  normalizeIssueHandling,
  normalizeStudentProgress,
  normalizeTeacherAssignment,
  readState,
  resolveProviderName,
  setScopeSnapshot,
  writeState,
};
