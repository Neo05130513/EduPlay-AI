import { AppShellNav } from './components/AppShellNav';
import type { AppMode } from './types/app';
import { Suspense, lazy, useState } from 'react';

const StudentModeShell = lazy(() =>
  import('./pages/student/StudentModeShell').then((module) => ({ default: module.StudentModeShell }))
);
const TestModePage = lazy(() =>
  import('./pages/test/TestModePage').then((module) => ({ default: module.TestModePage }))
);
const TeacherModePage = lazy(() =>
  import('./pages/teacher/TeacherModePage').then((module) => ({ default: module.TeacherModePage }))
);
const ParentModePage = lazy(() =>
  import('./pages/parent/ParentModePage').then((module) => ({ default: module.ParentModePage }))
);
const AdminModePage = lazy(() =>
  import('./pages/admin/AdminModePage').then((module) => ({ default: module.AdminModePage }))
);

export function MultiApp() {
  const [activeMode, setActiveMode] = useState<AppMode>('test');

  return (
    <main className="app-shell">
      <AppShellNav activeMode={activeMode} onModeChange={setActiveMode} />

      {activeMode === 'student' ? (
        <Suspense fallback={<section className="panel-card"><p>学生端加载中…</p></section>}>
          <StudentModeShell />
        </Suspense>
      ) : null}

      {activeMode === 'test' ? (
        <Suspense fallback={<section className="panel-card"><p>测试页加载中…</p></section>}>
          <TestModePage />
        </Suspense>
      ) : null}

      {activeMode === 'teacher' ? (
        <Suspense fallback={<section className="panel-card"><p>教师端加载中…</p></section>}>
          <TeacherModePage />
        </Suspense>
      ) : null}

      {activeMode === 'parent' ? (
        <Suspense fallback={<section className="panel-card"><p>家长端加载中…</p></section>}>
          <ParentModePage />
        </Suspense>
      ) : null}

      {activeMode === 'admin' ? (
        <Suspense fallback={<section className="panel-card"><p>管理端加载中…</p></section>}>
          <AdminModePage />
        </Suspense>
      ) : null}
    </main>
  );
}
