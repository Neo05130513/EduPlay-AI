import type { LessonSummary, StageId, StudentTaskFlowState } from '../types/student';

export const createInitialTaskFlowState = (
  lesson: LessonSummary
): StudentTaskFlowState => ({
  subject: lesson.subject,
  lessonTitle: lesson.lessonTitle,
  currentStage: 0,
  completedStages: [],
  entryMode: 'directStart',
  showLearnCards: false,
  hasChosenPath: false,
  activePrototypeGame: lesson.prototypeGame,
  activePracticeFocus: undefined,
  resumeAfterPrototype: false,
});

export const isStageCompleted = (
  state: StudentTaskFlowState,
  stage: StageId
) => state.completedStages.includes(stage);

export const markStageCompleted = (
  state: StudentTaskFlowState,
  stage: StageId
): StudentTaskFlowState => ({
  ...state,
  completedStages: state.completedStages.includes(stage)
    ? state.completedStages
    : [...state.completedStages, stage].sort((a, b) => a - b) as StageId[],
});

export const moveToStage = (
  state: StudentTaskFlowState,
  stage: StageId
): StudentTaskFlowState => ({
  ...state,
  currentStage: stage,
});
