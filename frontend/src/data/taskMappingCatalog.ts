import type { RawTaskMappingFile } from './taskMappingAdapter';

const taskMappingModules = import.meta.glob<RawTaskMappingFile>(
  '../../../data/task_mapping/小学/**/*.json',
  { eager: true, import: 'default' }
);

export interface TaskMappingCatalogEntry {
  path: string;
  file: RawTaskMappingFile;
}

export const taskMappingCatalog: TaskMappingCatalogEntry[] = Object.entries(taskMappingModules)
  .map(([path, file]) => ({ path, file }))
  .sort((a, b) => a.path.localeCompare(b.path, 'zh-CN'));

export const taskMappingFiles = taskMappingCatalog.map((entry) => entry.file);
