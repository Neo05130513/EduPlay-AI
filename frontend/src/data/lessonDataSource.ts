import type { LessonSummary } from '../types/student';

type LessonDataSourceMode = 'task_mapping' | 'all_task_mapping';

interface LessonDataSource {
  getLessons(): Promise<LessonSummary[]>;
}

class DemoTaskMappingLessonDataSource implements LessonDataSource {
  async getLessons(): Promise<LessonSummary[]> {
    const module = await import('./demoTaskMappingSource');
    return module.loadDemoTaskMappingLessons();
  }
}

class AsyncAllTaskMappingLessonDataSource implements LessonDataSource {
  async getLessons(): Promise<LessonSummary[]> {
    const module = await import('./allTaskMappingSource');
    return module.loadAllTaskMappingLessons();
  }
}

function resolveMode(): LessonDataSourceMode {
  const raw = import.meta.env.VITE_LESSON_DATA_SOURCE;
  if (raw === 'all_task_mapping') {
    return 'all_task_mapping';
  }
  if (raw === 'task_mapping' || !raw) {
    return 'task_mapping';
  }
  return 'task_mapping';
}

function createDataSource(mode: LessonDataSourceMode): LessonDataSource {
  if (mode === 'all_task_mapping') {
    return new AsyncAllTaskMappingLessonDataSource();
  }
  return new DemoTaskMappingLessonDataSource();
}

export async function loadLessonsFromDataSource(): Promise<LessonSummary[]> {
  const mode = resolveMode();
  const source = createDataSource(mode);
  return source.getLessons();
}
