import { StandaloneAppHeader } from './components/StandaloneAppHeader';
import { TeacherModePage } from './pages/teacher/TeacherModePage';

export function StandaloneTeacherApp() {
  return (
    <main className="app-shell">
      <StandaloneAppHeader kind="teacher" />
      <TeacherModePage />
    </main>
  );
}
