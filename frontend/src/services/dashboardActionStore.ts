import type {
  AdminConfigActionPayload,
  AdminConfigActionSnapshot,
  DashboardActionEnvelope,
  IssueHandlingPayload,
  IssueHandlingSnapshot,
  StudentProgressPayload,
  StudentProgressSnapshot,
  TeacherAssignmentPayload,
  TeacherAssignmentSnapshot,
} from '../types/dashboardActions';

export interface DashboardActionStore {
  loadTeacherAssignment(): Promise<TeacherAssignmentSnapshot>;
  saveTeacherAssignment(snapshot: TeacherAssignmentSnapshot): Promise<void>;
  loadStudentProgress(): Promise<StudentProgressSnapshot>;
  saveStudentProgress(snapshot: StudentProgressSnapshot): Promise<void>;
  loadIssueHandling(): Promise<IssueHandlingSnapshot>;
  saveIssueHandling(snapshot: IssueHandlingSnapshot): Promise<void>;
  loadAdminConfigAction(): Promise<AdminConfigActionSnapshot>;
  saveAdminConfigAction(snapshot: AdminConfigActionSnapshot): Promise<void>;
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const memoryStorage = new Map<string, string>();

const fallbackStorage: StorageLike = {
  getItem(key) {
    return memoryStorage.get(key) ?? null;
  },
  setItem(key, value) {
    memoryStorage.set(key, value);
  },
  removeItem(key) {
    memoryStorage.delete(key);
  },
};

function getStorage(): StorageLike {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return fallbackStorage;
}

const teacherAssignmentLessonKeysKey = 'eduplay.teacher.assignment.lessonKeys';
const teacherAssignmentLastAtKey = 'eduplay.teacher.assignment.lastAt';
const studentProgressRecordsKey = 'eduplay.student.progress.records';
const issueHandlingRecordsKey = 'eduplay.issue.handling.records';
const adminConfigActionKey = 'eduplay.admin.configAction.last';
const adminConfigActionLastAtKey = 'eduplay.admin.configAction.lastAt';

function parseStringArray(value: string | null): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

function parseStudentProgressSnapshot(value: string | null): StudentProgressSnapshot {
  if (!value) {
    return { records: [] };
  }

  try {
    const parsed = JSON.parse(value) as StudentProgressSnapshot;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.records)) {
      return { records: [] };
    }
    return {
      records: parsed.records.filter((item) => item && typeof item.lessonKey === 'string'),
    };
  } catch {
    return { records: [] };
  }
}

function parseIssueHandlingSnapshot(value: string | null): IssueHandlingSnapshot {
  if (!value) {
    return { records: [] };
  }

  try {
    const parsed = JSON.parse(value) as IssueHandlingSnapshot;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.records)) {
      return { records: [] };
    }
    return {
      records: parsed.records.filter((item) => item && typeof item.itemKey === 'string'),
    };
  } catch {
    return { records: [] };
  }
}

class LocalDashboardActionStore implements DashboardActionStore {
  async loadTeacherAssignment(): Promise<TeacherAssignmentSnapshot> {
    const storage = getStorage();
    const lessonKeys = parseStringArray(storage.getItem(teacherAssignmentLessonKeysKey));
    const lastPublishedAt = storage.getItem(teacherAssignmentLastAtKey);
    return {
      lessonKeys,
      lastPublishedAt,
    };
  }

  async saveTeacherAssignment(snapshot: TeacherAssignmentSnapshot): Promise<void> {
    const storage = getStorage();
    storage.setItem(teacherAssignmentLessonKeysKey, JSON.stringify(snapshot.lessonKeys));
    if (snapshot.lastPublishedAt) {
      storage.setItem(teacherAssignmentLastAtKey, snapshot.lastPublishedAt);
    } else {
      storage.removeItem(teacherAssignmentLastAtKey);
    }
  }

  async loadStudentProgress(): Promise<StudentProgressSnapshot> {
    const storage = getStorage();
    return parseStudentProgressSnapshot(storage.getItem(studentProgressRecordsKey));
  }

  async saveStudentProgress(snapshot: StudentProgressSnapshot): Promise<void> {
    const storage = getStorage();
    storage.setItem(studentProgressRecordsKey, JSON.stringify(snapshot));
  }

  async loadIssueHandling(): Promise<IssueHandlingSnapshot> {
    const storage = getStorage();
    return parseIssueHandlingSnapshot(storage.getItem(issueHandlingRecordsKey));
  }

  async saveIssueHandling(snapshot: IssueHandlingSnapshot): Promise<void> {
    const storage = getStorage();
    storage.setItem(issueHandlingRecordsKey, JSON.stringify(snapshot));
  }

  async loadAdminConfigAction(): Promise<AdminConfigActionSnapshot> {
    const storage = getStorage();
    const action = storage.getItem(adminConfigActionKey);
    const lastAppliedAt = storage.getItem(adminConfigActionLastAtKey);
    return {
      action,
      lastAppliedAt,
    };
  }

  async saveAdminConfigAction(snapshot: AdminConfigActionSnapshot): Promise<void> {
    const storage = getStorage();
    if (snapshot.action) {
      storage.setItem(adminConfigActionKey, snapshot.action);
    } else {
      storage.removeItem(adminConfigActionKey);
    }

    if (snapshot.lastAppliedAt) {
      storage.setItem(adminConfigActionLastAtKey, snapshot.lastAppliedAt);
    } else {
      storage.removeItem(adminConfigActionLastAtKey);
    }
  }
}

class ApiDashboardActionStore implements DashboardActionStore {
  constructor(private readonly fallback: DashboardActionStore) {}

  private buildEnvelope<T>(snapshot: T): DashboardActionEnvelope<T> {
    return {
      snapshot,
      meta: {
        source: 'eduplay_frontend',
        updatedAt: new Date().toISOString(),
      },
    };
  }

  private normalizeTeacherPayload(payload: TeacherAssignmentPayload): TeacherAssignmentSnapshot {
    const raw = 'snapshot' in payload ? payload.snapshot : payload;
    return {
      lessonKeys: Array.isArray(raw.lessonKeys)
        ? raw.lessonKeys.filter((item): item is string => typeof item === 'string')
        : [],
      lastPublishedAt:
        typeof raw.lastPublishedAt === 'string' || raw.lastPublishedAt === null
          ? raw.lastPublishedAt ?? null
          : null,
    };
  }

  private normalizeStudentProgressPayload(payload: StudentProgressPayload): StudentProgressSnapshot {
    const raw = 'snapshot' in payload ? payload.snapshot : payload;
    return {
      records: Array.isArray(raw.records)
        ? raw.records.filter((item) => item && typeof item.lessonKey === 'string')
        : [],
    };
  }

  private normalizeIssueHandlingPayload(payload: IssueHandlingPayload): IssueHandlingSnapshot {
    const raw = 'snapshot' in payload ? payload.snapshot : payload;
    return {
      records: Array.isArray(raw.records)
        ? raw.records.filter((item) => item && typeof item.itemKey === 'string')
        : [],
    };
  }

  private normalizeAdminPayload(payload: AdminConfigActionPayload): AdminConfigActionSnapshot {
    const raw = 'snapshot' in payload ? payload.snapshot : payload;
    return {
      action: typeof raw.action === 'string' || raw.action === null ? raw.action ?? null : null,
      lastAppliedAt:
        typeof raw.lastAppliedAt === 'string' || raw.lastAppliedAt === null
          ? raw.lastAppliedAt ?? null
          : null,
    };
  }

  async loadTeacherAssignment(): Promise<TeacherAssignmentSnapshot> {
    try {
      const response = await fetch(buildApiUrl('/api/dashboard-actions/teacher-assignment'), {
        method: 'GET',
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = (await response.json()) as TeacherAssignmentPayload;
      return this.normalizeTeacherPayload(payload);
    } catch {
      return this.fallback.loadTeacherAssignment();
    }
  }

  async saveTeacherAssignment(snapshot: TeacherAssignmentSnapshot): Promise<void> {
    try {
      const response = await fetch(buildApiUrl('/api/dashboard-actions/teacher-assignment'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.buildEnvelope(snapshot)),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch {
      await this.fallback.saveTeacherAssignment(snapshot);
    }
  }

  async loadStudentProgress(): Promise<StudentProgressSnapshot> {
    try {
      const response = await fetch(buildApiUrl('/api/dashboard-actions/student-progress'), {
        method: 'GET',
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = (await response.json()) as StudentProgressPayload;
      return this.normalizeStudentProgressPayload(payload);
    } catch {
      return this.fallback.loadStudentProgress();
    }
  }

  async saveStudentProgress(snapshot: StudentProgressSnapshot): Promise<void> {
    try {
      const response = await fetch(buildApiUrl('/api/dashboard-actions/student-progress'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.buildEnvelope(snapshot)),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch {
      await this.fallback.saveStudentProgress(snapshot);
    }
  }

  async loadIssueHandling(): Promise<IssueHandlingSnapshot> {
    try {
      const response = await fetch(buildApiUrl('/api/dashboard-actions/issue-handling'), {
        method: 'GET',
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = (await response.json()) as IssueHandlingPayload;
      return this.normalizeIssueHandlingPayload(payload);
    } catch {
      return this.fallback.loadIssueHandling();
    }
  }

  async saveIssueHandling(snapshot: IssueHandlingSnapshot): Promise<void> {
    try {
      const response = await fetch(buildApiUrl('/api/dashboard-actions/issue-handling'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.buildEnvelope(snapshot)),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch {
      await this.fallback.saveIssueHandling(snapshot);
    }
  }

  async loadAdminConfigAction(): Promise<AdminConfigActionSnapshot> {
    try {
      const response = await fetch(buildApiUrl('/api/dashboard-actions/admin-config'), { method: 'GET' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = (await response.json()) as AdminConfigActionPayload;
      return this.normalizeAdminPayload(payload);
    } catch {
      return this.fallback.loadAdminConfigAction();
    }
  }

  async saveAdminConfigAction(snapshot: AdminConfigActionSnapshot): Promise<void> {
    try {
      const response = await fetch(buildApiUrl('/api/dashboard-actions/admin-config'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.buildEnvelope(snapshot)),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch {
      await this.fallback.saveAdminConfigAction(snapshot);
    }
  }
}

function resolveStoreMode(): 'local' | 'api' {
  return import.meta.env.VITE_DASHBOARD_ACTION_STORE === 'api' ? 'api' : 'local';
}

function resolveApiBase(): string {
  const base = import.meta.env.VITE_DASHBOARD_ACTION_API_BASE;
  if (!base) return '';
  return base.endsWith('/') ? base.slice(0, -1) : base;
}

function resolveScopeQuery(): string {
  const schoolId = import.meta.env.VITE_DASHBOARD_SCOPE_SCHOOL_ID;
  const classId = import.meta.env.VITE_DASHBOARD_SCOPE_CLASS_ID;
  const userId = import.meta.env.VITE_DASHBOARD_SCOPE_USER_ID;

  const params = new URLSearchParams();
  if (schoolId) params.set('schoolId', schoolId);
  if (classId) params.set('classId', classId);
  if (userId) params.set('userId', userId);

  const query = params.toString();
  return query ? `?${query}` : '';
}

function buildApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${resolveApiBase()}${normalizedPath}${resolveScopeQuery()}`;
}

function createDashboardActionStore(): DashboardActionStore {
  const local = new LocalDashboardActionStore();
  if (resolveStoreMode() === 'api') {
    return new ApiDashboardActionStore(local);
  }
  return local;
}

export const dashboardActionStore: DashboardActionStore = createDashboardActionStore();
