import type { AppMode } from '../types/app';

type AppRole = AppMode | 'multi';

export interface AppShellConfig {
  appRole: AppRole;
  fixedMode: AppMode | null;
  showModeNav: boolean;
}

function normalizeRole(raw: string | undefined): AppRole {
  if (raw === 'student' || raw === 'teacher' || raw === 'parent' || raw === 'admin' || raw === 'test') {
    return raw;
  }
  return 'multi';
}

export function resolveAppShellConfig(): AppShellConfig {
  const appRole = normalizeRole(import.meta.env.VITE_APP_ROLE);
  return {
    appRole,
    fixedMode: appRole === 'multi' ? null : appRole,
    showModeNav: appRole === 'multi',
  };
}
