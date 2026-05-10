import { StandaloneAppHeader } from './components/StandaloneAppHeader';
import { ParentModePage } from './pages/parent/ParentModePage';

export function StandaloneParentApp() {
  return (
    <main className="app-shell">
      <StandaloneAppHeader kind="parent" />
      <ParentModePage />
    </main>
  );
}
