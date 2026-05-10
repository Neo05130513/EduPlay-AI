import { useEffect, useMemo, useState } from 'react';
import type { LessonSummary, StageId, StudentRouteState, StudentTaskFlowState } from '../types/student';
import { createInitialTaskFlowState, markStageCompleted, moveToStage } from './studentTaskFlow';

export function useStudentTaskFlow(lessons: LessonSummary[]) {
  const [route, setRoute] = useState<StudentRouteState>({ name: 'today' });
  const fallbackLesson = lessons[0] ?? null;
  const subjectPool = [...new Set(lessons.map((lesson) => lesson.subject))];
  const [activeSubject, setActiveSubject] = useState(subjectPool[0] ?? '');

  const subjectLessons = useMemo(() => {
    const matched = lessons.filter((lesson) => lesson.subject === activeSubject);
    if (matched.length > 0) return matched;
    return fallbackLesson ? [fallbackLesson] : [];
  }, [activeSubject, fallbackLesson, lessons]);

  const [activeLessonTitle, setActiveLessonTitle] = useState(subjectLessons[0]?.lessonTitle ?? fallbackLesson?.lessonTitle ?? '');

  const activeLesson =
    subjectLessons.find((lesson) => lesson.lessonTitle === activeLessonTitle) ?? subjectLessons[0] ?? fallbackLesson;

  const [taskFlowState, setTaskFlowState] = useState<StudentTaskFlowState | null>(() =>
    activeLesson ? createInitialTaskFlowState(activeLesson) : null
  );

  useEffect(() => {
    if (lessons.length === 0) return;

    const hasActiveSubject = lessons.some((lesson) => lesson.subject === activeSubject);
    const nextSubject = hasActiveSubject ? activeSubject : lessons[0].subject;
    const nextSubjectLessons = lessons.filter((lesson) => lesson.subject === nextSubject);
    const nextLesson =
      nextSubjectLessons.find((lesson) => lesson.lessonTitle === activeLessonTitle) ?? nextSubjectLessons[0] ?? lessons[0];

    if (activeSubject !== nextSubject) {
      setActiveSubject(nextSubject);
    }
    if (activeLessonTitle !== nextLesson.lessonTitle) {
      setActiveLessonTitle(nextLesson.lessonTitle);
    }
    setTaskFlowState((prev) => prev ?? createInitialTaskFlowState(nextLesson));
  }, [activeLessonTitle, activeSubject, lessons]);

  const selectSubject = (subject: string) => {
    const nextLessons = lessons.filter((lesson) => lesson.subject === subject);
    const nextLesson = nextLessons[0] ?? fallbackLesson;
    if (!nextLesson) return;
    setActiveSubject(subject);
    setActiveLessonTitle(nextLesson.lessonTitle);
    setTaskFlowState(createInitialTaskFlowState(nextLesson));
    setRoute({ name: 'today' });
  };

  const selectLesson = (lesson: LessonSummary) => {
    setActiveLessonTitle(lesson.lessonTitle);
    setTaskFlowState(createInitialTaskFlowState(lesson));
    setRoute({ name: 'lesson' });
  };

  const selectPath = (mode: 'learnFirst' | 'directStart') => {
    setTaskFlowState((prev) =>
      prev
        ? {
            ...prev,
            entryMode: mode,
            currentStage: 0,
            completedStages: [],
            hasChosenPath: true,
            resumeAfterPrototype: false,
            showLearnCards: mode === 'learnFirst',
          }
        : prev
    );
  };

  const selectStage = (stage: StageId) => {
    setTaskFlowState((prev) => {
      if (!prev || !prev.hasChosenPath) {
        return prev;
      }

      const maxUnlockedStage = prev.completedStages.length as StageId;
      const nextStage = stage > maxUnlockedStage ? maxUnlockedStage : stage;
      return moveToStage(prev, nextStage);
    });
  };

  const goToLessonPage = () => {
    setRoute({ name: 'lesson' });
  };

  const completeStage = (stage: StageId) => {
    setTaskFlowState((prev) => {
      if (!prev) return prev;
      const progressed = markStageCompleted(prev, stage);
      const nextStage = Math.min(stage + 1, 2) as StageId;
      return {
        ...progressed,
        currentStage: stage === 2 ? 2 : nextStage,
        showLearnCards: false,
      };
    });
  };

  const enterPrototype = (practiceFocus?: string) => {
    if (!activeLesson) return;
    setTaskFlowState((prev) =>
      prev
        ? {
            ...prev,
            hasChosenPath: true,
            activePrototypeGame: activeLesson.prototypeGame ?? 'generic-task',
            activePracticeFocus: practiceFocus,
          }
        : prev
    );
    setRoute({ name: 'prototype', gameId: activeLesson.prototypeGame ?? 'generic-task', practiceFocus });
  };

  const returnFromPrototype = () => {
    setTaskFlowState((prev) =>
      prev
        ? {
            ...markStageCompleted(prev, 1),
            currentStage: 2,
            resumeAfterPrototype: true,
            activePracticeFocus: undefined,
            showLearnCards: false,
            hasChosenPath: true,
          }
        : prev
    );
    setRoute({ name: 'lesson' });
  };

  const backToTasks = () => {
    setRoute({ name: 'lesson' });
  };

  const backToToday = () => {
    setRoute({ name: 'today' });
  };

  return {
    lessons,
    route,
    activeSubject,
    activeLesson,
    taskFlowState,
    actions: {
      selectSubject,
      selectLesson,
      selectPath,
      selectStage,
      completeStage,
      enterPrototype,
      returnFromPrototype,
      backToTasks,
      backToToday,
      goToLessonPage,
    },
  };
}
