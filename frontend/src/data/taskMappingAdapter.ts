import type { LessonSummary } from '../types/student';
import {
  buildWeeklyLessonKey,
  resolveWeeklyDeliveryStatus,
  weeklyDisplayLessonKeySet,
} from './weeklySprintScope';

export interface RawTaskMappingCard {
  task_id: string;
  module_index: number;
  module_title: string;
  lesson_title: string;
  subject: string;
  grade: string;
  term: string;
  difficulty: string;
  session_minutes: number;
  knowledge_focus: string[];
  task_type: string;
  game_mechanics: string[];
  tags: string[];
  completion_signal: string;
}

export interface RawTaskMappingBook {
  stage: string;
  subject: string;
  version: string;
  grade: string;
  term: string;
  mapping_version: string;
}

export interface RawTaskMappingFile extends RawTaskMappingBook {
  task_cards: RawTaskMappingCard[];
}

export interface PrototypeBinding {
  prototypeLabel: string;
  prototypeGame?: string;
  prototypeKind?: 'exclusive' | 'template';
  playTemplate: string;
  learningGoals: string[];
  reviewHint: string;
  stagePlayLabels: [string, string, string];
  stageGoals: [string, string, string];
}

export interface TaskMappingLessonSource {
  book: RawTaskMappingBook;
  card: RawTaskMappingCard;
  binding: PrototypeBinding;
}

export function buildDefaultBinding(card: RawTaskMappingCard): PrototypeBinding {
  return {
    prototypeLabel: '通用任务玩法',
    prototypeGame: 'generic-task',
    prototypeKind: 'template',
    playTemplate: 'generic_task',
    learningGoals: card.knowledge_focus.length > 0 ? card.knowledge_focus : [card.completion_signal],
    reviewHint: `当前课次《${card.lesson_title}》已切到通用任务玩法，可继续在真实任务流中完成核心闯关。`,
    stagePlayLabels: ['知识热身', card.task_type || '核心任务', '学习回顾'],
    stageGoals: [
      `先进入《${card.lesson_title}》相关知识状态`,
      card.completion_signal,
      `回顾《${card.lesson_title}》的关键知识点与完成结果`,
    ],
  };
}

export function adaptTaskMappingLesson(source: TaskMappingLessonSource): LessonSummary | null {
  const { book, card, binding } = source;
  const weeklyKey = buildWeeklyLessonKey({
    subject: card.subject,
    grade: card.grade,
    term: card.term,
    lessonTitle: card.lesson_title,
  });

  if (!weeklyDisplayLessonKeySet.has(weeklyKey)) {
    return null;
  }

  return {
    taskId: card.task_id,
    subject: card.subject,
    grade: card.grade,
    term: card.term,
    moduleIndex: card.module_index,
    moduleTitle: card.module_title,
    lessonTitle: card.lesson_title,
    difficulty: card.difficulty,
    sessionMinutes: card.session_minutes,
    learningGoals: binding.learningGoals,
    tags: [...card.tags, card.task_type, ...card.game_mechanics].slice(0, 4),
    playTemplate: binding.playTemplate,
    prototypeLabel: binding.prototypeLabel,
    prototypeGame: binding.prototypeGame,
    prototypeKind: binding.prototypeKind ?? (binding.prototypeGame ? 'template' : undefined),
    reviewHint: binding.reviewHint,
    sourceVersion: `${book.version} · ${book.mapping_version}`,
    gameplayStatus: binding.prototypeGame ? 'prototype_ready' : 'placeholder',
    deliveryStatus: resolveWeeklyDeliveryStatus({
      subject: card.subject,
      grade: card.grade,
      term: card.term,
      lessonTitle: card.lesson_title,
    }) ?? undefined,
    taskStages: [
      {
        title: '热身识别',
        play: binding.stagePlayLabels[0],
        goal: binding.stageGoals[0],
        reward: '+10 星尘',
      },
      {
        title: '核心闯关',
        play: binding.stagePlayLabels[1],
        goal: binding.stageGoals[1],
        reward: '+18 星尘',
      },
      {
        title: '复盘加固',
        play: binding.stagePlayLabels[2],
        goal: binding.stageGoals[2],
        reward: '+12 星尘',
      },
    ],
  };
}
