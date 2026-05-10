import { StandaloneAppHeader } from './components/StandaloneAppHeader';
import { TestModePage } from './pages/test/TestModePage';

export function StandaloneTestApp() {
  return (
    <main className="app-shell">
      <StandaloneAppHeader kind="test" />
      <TestModePage />
    </main>
  );
}
