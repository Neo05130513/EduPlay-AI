import type { LessonSummary } from '../types/student';
import { prototypeBindings, subjectPlayTemplateRegistry } from './prototypeBindings';
import type {
  PrototypeBinding,
  RawTaskMappingCard,
  RawTaskMappingFile,
  TaskMappingLessonSource,
} from './taskMappingAdapter';
import { buildDefaultBinding } from './taskMappingAdapter';
import {
  buildWeeklyLessonKey,
  resolveWeeklyDeliveryStatus,
  weeklyDisplayLessonKeySet,
  weeklyDisplayLessonOrder,
  weeklyDisplayLessonRefs,
} from './weeklySprintScope';

type TemplateRegistry = Record<string, Record<string, PrototypeBinding>>;
const templateRegistry = subjectPlayTemplateRegistry as unknown as TemplateRegistry;

const taskMappingModules = import.meta.glob<RawTaskMappingFile>(
  '../../../data/task_mapping/小学/{数学,语文}/**/*.json',
  { import: 'default' }
);

function pickTaskCard(file: RawTaskMappingFile, lessonTitle: string): RawTaskMappingCard {
  const card = file.task_cards.find((entry) => entry.lesson_title === lessonTitle);
  if (!card) {
    throw new Error(`Task mapping lesson not found: ${file.grade}${file.term} - ${lessonTitle}`);
  }
  return card;
}

async function findTaskMappingFile(grade: string, term: string, subject: string): Promise<RawTaskMappingFile> {
  const matchedEntry = Object.entries(taskMappingModules).find(([path]) => {
    return path.includes(`/${subject}/`) && path.includes(`_${grade}${term}_任务映射.json`);
  });

  if (!matchedEntry) {
    throw new Error(`Task mapping file not found: ${subject} ${grade}${term}`);
  }

  const [, loader] = matchedEntry;
  return (await loader()) as RawTaskMappingFile;
}

function createLessonSource(
  file: RawTaskMappingFile,
  lessonTitle: string,
  binding: PrototypeBinding
): TaskMappingLessonSource {
  return {
    book: {
      stage: file.stage,
      subject: file.subject,
      version: file.version,
      grade: file.grade,
      term: file.term,
      mapping_version: file.mapping_version,
    },
    card: pickTaskCard(file, lessonTitle),
    binding,
  };
}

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
  };
}

export async function loadDemoTaskMappingLessons(): Promise<LessonSummary[]> {
  const requiredRefs = new Map<string, { subject: string; grade: string; term: string }>();

  for (const ref of weeklyDisplayLessonRefs) {
    requiredRefs.set(`${ref.subject}::${ref.grade}::${ref.term}`, {
      subject: ref.subject,
      grade: ref.grade,
      term: ref.term,
    });
  }

  for (const binding of prototypeBindings) {
    requiredRefs.set(`${binding.subject}::${binding.grade}::${binding.term}`, {
      subject: binding.subject,
      grade: binding.grade,
      term: binding.term,
    });
  }

  const loadedFiles = await Promise.all(
    [...requiredRefs.values()].map((ref) => findTaskMappingFile(ref.grade, ref.term, ref.subject))
  );

  const fileMap = new Map(
    loadedFiles.map((file) => [`${file.subject}::${file.grade}::${file.term}`, file])
  );

  const explicitLessons = prototypeBindings.map((binding) => {
    const file = fileMap.get(`${binding.subject}::${binding.grade}::${binding.term}`);
    if (!file) {
      throw new Error(`Task mapping file not preloaded: ${binding.subject} ${binding.grade}${binding.term}`);
    }
    return createLessonSource(file, binding.lessonTitle, binding);
  });

  const explicitTaskIds = new Set(explicitLessons.map((lesson) => lesson.card.task_id));

  const inferredLessons = loadedFiles.flatMap((file) =>
    file.task_cards
      .filter((card) => {
        if (explicitTaskIds.has(card.task_id)) return false;
        const key = buildWeeklyLessonKey({
          subject: card.subject,
          grade: card.grade,
          term: card.term,
          lessonTitle: card.lesson_title,
        });
        return weeklyDisplayLessonKeySet.has(key);
      })
      .map((card) => ({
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
      }))
  );

  return [...explicitLessons, ...inferredLessons]
    .map((source) =>
      buildLessonSummary(
        source,
        resolveWeeklyDeliveryStatus({
          subject: source.card.subject,
          grade: source.card.grade,
          term: source.card.term,
          lessonTitle: source.card.lesson_title,
        }) ?? undefined
      )
    )
    .sort((a, b) => {
      const keyA = buildWeeklyLessonKey({
        subject: a.subject,
        grade: a.grade,
        term: a.term,
        lessonTitle: a.lessonTitle,
      });
      const keyB = buildWeeklyLessonKey({
        subject: b.subject,
        grade: b.grade,
        term: b.term,
        lessonTitle: b.lessonTitle,
      });
      const orderA = weeklyDisplayLessonOrder.get(keyA) ?? Number.MAX_SAFE_INTEGER;
      const orderB = weeklyDisplayLessonOrder.get(keyB) ?? Number.MAX_SAFE_INTEGER;
      return orderA - orderB;
    });
}
