export type StageId = 0 | 1 | 2;

export interface LessonTaskCard {
  title: string;
  play: string;
  goal: string;
  reward: string;
}

export interface LessonSummary {
  taskId?: string;
  subject: string;
  grade: string;
  term: string;
  moduleIndex?: number;
  moduleTitle: string;
  lessonTitle: string;
  difficulty: string;
  sessionMinutes: number;
  learningGoals: string[];
  tags: string[];
  playTemplate?: string;
  prototypeLabel?: string;
  prototypeGame?: string;
  prototypeKind?: 'exclusive' | 'template';
  reviewHint?: string;
  sourceVersion?: string;
  gameplayStatus?: 'prototype_ready' | 'placeholder';
  deliveryStatus?: 'showcase' | 'full_experience';
  taskStages: LessonTaskCard[];
}

export interface StudentTaskFlowState {
  subject: string;
  lessonTitle: string;
  currentStage: StageId;
  completedStages: StageId[];
  entryMode: 'learnFirst' | 'directStart';
  showLearnCards: boolean;
  hasChosenPath: boolean;
  activePrototypeGame?: string;
  activePracticeFocus?: string;
  resumeAfterPrototype: boolean;
}

export interface StudentGameResult {
  score: number;
  rank: string;
  completedAt: string;
  knowledgeBadges: string[];
  mistakeTraps: string[];
  repairedTraps?: string[];
  energyLeft: number;
  comboBest: number;
  levelCount: number;
}

export interface StudentRouteState {
  name: 'today' | 'lesson' | 'prototype';
  gameId?: string;
  practiceFocus?: string;
}
