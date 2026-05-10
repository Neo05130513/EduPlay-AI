import { StandaloneAppHeader } from './components/StandaloneAppHeader';
import { AdminModePage } from './pages/admin/AdminModePage';

export function StandaloneAdminApp() {
  return (
    <main className="app-shell">
      <StandaloneAppHeader kind="admin" />
      <AdminModePage />
    </main>
  );
}
