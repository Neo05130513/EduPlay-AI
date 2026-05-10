/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_LESSON_DATA_SOURCE?: string;
  readonly VITE_DASHBOARD_ACTION_STORE?: 'local' | 'api';
  readonly VITE_DASHBOARD_ACTION_API_BASE?: string;
  readonly VITE_DASHBOARD_SCOPE_SCHOOL_ID?: string;
  readonly VITE_DASHBOARD_SCOPE_CLASS_ID?: string;
  readonly VITE_DASHBOARD_SCOPE_USER_ID?: string;
}
