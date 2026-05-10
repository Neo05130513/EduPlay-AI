import type { LessonSummary } from '../types/student';
import { subjectPlayTemplateRegistry } from './prototypeBindings';
import type { PrototypeBinding, RawTaskMappingCard, RawTaskMappingFile, TaskMappingLessonSource } from './taskMappingAdapter';
import { buildDefaultBinding } from './taskMappingAdapter';
import { resolveWeeklyDeliveryStatus } from './weeklySprintScope';

type TemplateRegistry = Record<string, Record<string, PrototypeBinding>>;
const templateRegistry = subjectPlayTemplateRegistry as unknown as TemplateRegistry;

const subjectTaskMappingModules = import.meta.glob<RawTaskMappingFile>(
  '../../../data/task_mapping/小学/{数学,语文,英语,道德与法治,音乐,美术}/*.json',
  { import: 'default' }
);

function inferBinding(card: RawTaskMappingCard): PrototypeBinding {
  const subjectRegistry = templateRegistry[card.subject];
  if (subjectRegistry) {
    const matched = subjectRegistry[card.task_type];
    if (matched) {
      return {
        ...matched,
        learningGoals:
          card.knowledge_focus.length > 0
            ? card.knowledge_focus.slice(0, 3)
            : matched.learningGoals,
      };
    }
  }
  return buildDefaultBinding(card);
}

function buildLessonSummary(
  source: TaskMappingLessonSource,
  deliveryStatus?: 'showcase' | 'full_experience'
): LessonSummary {
  return {
    taskId: source.card.task_id,
    subject: source.card.subject,
    grade: source.card.grade,
    term: source.card.term,
    moduleIndex: source.card.module_index,
    moduleTitle: source.card.module_title,
    lessonTitle: source.card.lesson_title,
    difficulty: source.card.difficulty,
    sessionMinutes: source.card.session_minutes,
    learningGoals:
      source.binding.learningGoals.length > 0
        ? source.binding.learningGoals
        : source.card.knowledge_focus.length > 0
          ? source.card.knowledge_focus
          : [source.card.completion_signal],
    tags: [...source.card.tags, source.card.task_type, ...source.card.game_mechanics].slice(0, 4),
    playTemplate: source.binding.playTemplate,
    prototypeLabel: source.binding.prototypeLabel,
    prototypeGame: source.binding.prototypeGame,
    prototypeKind: source.binding.prototypeKind ?? (source.binding.prototypeGame ? 'template' : undefined),
    reviewHint: source.binding.reviewHint,
    sourceVersion: `${source.book.version} · ${source.book.mapping_version}`,
    gameplayStatus: source.binding.prototypeGame ? 'prototype_ready' : 'placeholder',
    deliveryStatus,
    taskStages: [
      {
        title: '热身识别',
        play: source.binding.stagePlayLabels[0],
        goal: source.binding.stageGoals[0],
        reward: '+10 星尘',
      },
      {
        title: '核心闯关',
        play: source.binding.stagePlayLabels[1],
        goal: source.binding.stageGoals[1],
        reward: '+18 星尘',
      },
      {
        title: '复盘加固',
        play: source.binding.stagePlayLabels[2],
        goal: source.binding.stageGoals[2],
        reward: '+12 星尘',
      },
    ],
  };}

function sortLessons(a: LessonSummary, b: LessonSummary) {
  const subjectOrder = a.subject.localeCompare(b.subject, 'zh-CN');
  if (subjectOrder !== 0) return subjectOrder;
  const gradeOrder = a.grade.localeCompare(b.grade, 'zh-CN');
  if (gradeOrder !== 0) return gradeOrder;
  const termOrder = a.term.localeCompare(b.term, 'zh-CN');
  if (termOrder !== 0) return termOrder;
  const moduleOrder = (a.moduleIndex ?? 0) - (b.moduleIndex ?? 0);
  if (moduleOrder !== 0) return moduleOrder;
  return a.lessonTitle.localeCompare(b.lessonTitle, 'zh-CN');
}

async function loadSubjectTaskMappingFiles(): Promise<RawTaskMappingFile[]> {
  const loaded = await Promise.all(Object.values(subjectTaskMappingModules).map((loader) => loader()));
  return loaded as RawTaskMappingFile[];
}

export async function loadAllTaskMappingLessons(): Promise<LessonSummary[]> {
  const files = await loadSubjectTaskMappingFiles();

  return files
    .flatMap((file) =>
      file.task_cards.map((card) => {
        const source: TaskMappingLessonSource = {
          book: {
            stage: file.stage,
            subject: file.subject,
            version: file.version,
            grade: file.grade,
            term: file.term,
            mapping_version: file.mapping_version,
          },
          card,
          binding: inferBinding(card),
        };

        return buildLessonSummary(
          source,
          resolveWeeklyDeliveryStatus({
            subject: card.subject,
            grade: card.grade,
            term: card.term,
            lessonTitle: card.lesson_title,
          }) ?? 'showcase'
        );
      })
    )
    .sort(sortLessons);
}
