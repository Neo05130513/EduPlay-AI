import { resolveAppShellConfig } from './config/appRole';
import { MultiApp } from './MultiApp';
import { StandaloneAdminApp } from './StandaloneAdminApp';
import { StandaloneParentApp } from './StandaloneParentApp';
import { StandaloneStudentApp } from './StandaloneStudentApp';
import { StandaloneTeacherApp } from './StandaloneTeacherApp';
import { StandaloneTestApp } from './StandaloneTestApp';

export function App() {
  const { appRole } = resolveAppShellConfig();

  if (appRole === 'student') {
    return <StandaloneStudentApp />;
  }

  if (appRole === 'teacher') {
    return <StandaloneTeacherApp />;
  }

  if (appRole === 'parent') {
    return <StandaloneParentApp />;
  }

  if (appRole === 'admin') {
    return <StandaloneAdminApp />;
  }

  if (appRole === 'test') {
    return <StandaloneTestApp />;
  }

  return <MultiApp />;
}
