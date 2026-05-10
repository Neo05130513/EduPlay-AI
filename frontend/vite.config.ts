// @ts-nocheck
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

interface TeacherAssignmentSnapshot {
  lessonKeys: string[];
  lastPublishedAt: string | null;
}

interface StudentProgressRecord {
  lessonKey: string;
  lessonTitle: string;
  subject: string;
  status: 'not_started' | 'in_progress' | 'completed';
  completedStages: number;
  updatedAt: string | null;
}

interface StudentProgressSnapshot {
  records: StudentProgressRecord[];
}

interface AdminConfigActionSnapshot {
  action: string | null;
  lastAppliedAt: string | null;
}

interface IssueHandlingRecord {
  itemKey: string;
  status: 'pending' | 'in_progress' | 'resolved';
  owner: string | null;
  note: string | null;
  updatedAt: string | null;
}

interface IssueHandlingSnapshot {
  records: IssueHandlingRecord[];
}

interface DashboardActionEnvelope<T> {
  snapshot: T;
  meta: {
    source: string;
    updatedAt: string;
  };
}

function dashboardActionMockPlugin(): Plugin {
  const state = {
    teacherAssignment: {
      lessonKeys: [],
      lastPublishedAt: null,
    } as TeacherAssignmentSnapshot,
    studentProgress: {
      records: [],
    } as StudentProgressSnapshot,
    issueHandling: {
      records: [],
    } as IssueHandlingSnapshot,
    adminConfig: {
      action: null,
      lastAppliedAt: null,
    } as AdminConfigActionSnapshot,
  };

  const readBody = (req: any) =>
    new Promise<string>((resolve, reject) => {
      let raw = '';
      req.on('data', (chunk: string) => {
        raw += chunk;
      });
      req.on('end', () => resolve(raw));
      req.on('error', reject);
    });

  const writeJson = (res: any, body: unknown, status = 200) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(body));
  };

  const buildEnvelope = <T,>(snapshot: T): DashboardActionEnvelope<T> => ({
    snapshot,
    meta: {
      source: 'vite_mock_api',
      updatedAt: new Date().toISOString(),
    },
  });

  const parseEnvelope = <T,>(raw: unknown): T | null => {
    if (!raw || typeof raw !== 'object') return null;
    const maybeEnvelope = raw as { snapshot?: unknown };
    if ('snapshot' in maybeEnvelope) {
      return (maybeEnvelope.snapshot as T) ?? null;
    }
    return raw as T;
  };

  return {
    name: 'dashboard-action-mock-api',
    configureServer(server) {
      server.middlewares.use('/api/dashboard-actions/teacher-assignment', async (req, res, next) => {
        if ((req as any).method === 'GET') {
          writeJson(res, buildEnvelope(state.teacherAssignment));
          return;
        }

        if ((req as any).method === 'PUT') {
          try {
            const body = await readBody(req);
            const parsed = JSON.parse(body || '{}');
            const snapshot = parseEnvelope<TeacherAssignmentSnapshot>(parsed);
            if (!snapshot || !Array.isArray(snapshot.lessonKeys)) {
              writeJson(res, { message: 'Invalid teacher assignment payload' }, 400);
              return;
            }
            state.teacherAssignment = {
              lessonKeys: snapshot.lessonKeys.filter((item) => typeof item === 'string'),
              lastPublishedAt:
                typeof snapshot.lastPublishedAt === 'string' || snapshot.lastPublishedAt === null
                  ? snapshot.lastPublishedAt
                  : null,
            };
            writeJson(res, buildEnvelope(state.teacherAssignment), 200);
          } catch {
            writeJson(res, { message: 'Invalid JSON payload' }, 400);
          }
          return;
        }

        next();
      });

      server.middlewares.use('/api/dashboard-actions/student-progress', async (req, res, next) => {
        if ((req as any).method === 'GET') {
          writeJson(res, buildEnvelope(state.studentProgress));
          return;
        }

        if ((req as any).method === 'PUT') {
          try {
            const body = await readBody(req);
            const parsed = JSON.parse(body || '{}');
            const snapshot = parseEnvelope<StudentProgressSnapshot>(parsed);
            if (!snapshot || !Array.isArray(snapshot.records)) {
              writeJson(res, { message: 'Invalid student progress payload' }, 400);
              return;
            }
            state.studentProgress = {
              records: snapshot.records.filter((item) => item && typeof item.lessonKey === 'string'),
            };
            writeJson(res, buildEnvelope(state.studentProgress), 200);
          } catch {
            writeJson(res, { message: 'Invalid JSON payload' }, 400);
          }
          return;
        }

        next();
      });

      server.middlewares.use('/api/dashboard-actions/issue-handling', async (req, res, next) => {
        if ((req as any).method === 'GET') {
          writeJson(res, buildEnvelope(state.issueHandling));
          return;
        }

        if ((req as any).method === 'PUT') {
          try {
            const body = await readBody(req);
            const parsed = JSON.parse(body || '{}');
            const snapshot = parseEnvelope<IssueHandlingSnapshot>(parsed);
            if (!snapshot || !Array.isArray(snapshot.records)) {
              writeJson(res, { message: 'Invalid issue handling payload' }, 400);
              return;
            }
            state.issueHandling = {
              records: snapshot.records.filter((item) => item && typeof item.itemKey === 'string'),
            };
            writeJson(res, buildEnvelope(state.issueHandling), 200);
          } catch {
            writeJson(res, { message: 'Invalid JSON payload' }, 400);
          }
          return;
        }

        next();
      });

      server.middlewares.use('/api/dashboard-actions/admin-config', async (req, res, next) => {
        if ((req as any).method === 'GET') {
          writeJson(res, buildEnvelope(state.adminConfig));
          return;
        }

        if ((req as any).method === 'PUT') {
          try {
            const body = await readBody(req);
            const parsed = JSON.parse(body || '{}');
            const snapshot = parseEnvelope<AdminConfigActionSnapshot>(parsed);
            if (!snapshot) {
              writeJson(res, { message: 'Invalid admin config payload' }, 400);
              return;
            }
            state.adminConfig = {
              action: typeof snapshot.action === 'string' || snapshot.action === null ? snapshot.action : null,
              lastAppliedAt:
                typeof snapshot.lastAppliedAt === 'string' || snapshot.lastAppliedAt === null
                  ? snapshot.lastAppliedAt
                  : null,
            };
            writeJson(res, buildEnvelope(state.adminConfig), 200);
          } catch {
            writeJson(res, { message: 'Invalid JSON payload' }, 400);
          }
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), dashboardActionMockPlugin()],
  build: {
    rollupOptions: {
      input: path.resolve(__dirname, process.env.APP_HTML || 'index.html'),
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react')) {
            return 'react';
          }
          if (id.includes('/src/data/allTaskMappingSource.ts')) {
            return 'all-task-mapping-core';
          }
          if (id.includes('/data/task_mapping/小学/数学/')) {
            return 'all-task-mapping-math';
          }
          if (id.includes('/data/task_mapping/小学/语文/')) {
            return 'all-task-mapping-chinese';
          }
          if (id.includes('/data/task_mapping/小学/英语/')) {
            return 'all-task-mapping-english';
          }
          if (id.includes('/data/task_mapping/小学/道德与法治/')) {
            return 'all-task-mapping-morality';
          }
          if (id.includes('/data/task_mapping/小学/音乐/')) {
            return 'all-task-mapping-music';
          }
          if (id.includes('/data/task_mapping/小学/美术/')) {
            return 'all-task-mapping-art';
          }
          if (
            id.includes('/src/data/demoTaskMappingSource.ts') ||
            id.includes('/src/data/prototypeBindings.ts') ||
            id.includes('/src/data/weeklySprintScope.ts') ||
            id.includes('/src/data/taskMappingAdapter.ts')
          ) {
            return 'demo-task-mapping';
          }
          if (id.includes('/src/data/dashboardOverviewFactory.ts')) {
            return 'dashboard-overview';
          }
          return undefined;
        },
      },
    },
  },
});
