import { useEffect, useMemo, useState } from 'react';
import { StudentTodayTasksPage } from './StudentTodayTasksPage';
import { StudentLessonPage } from './StudentLessonPage';
import { PrototypeGamePage } from './PrototypeGamePage';
import { useStudentTaskFlow } from '../../state/useStudentTaskFlow';
import { loadLessonsFromDataSource } from '../../data/lessonDataSource';
import type { LessonSummary, StageId, StudentGameResult } from '../../types/student';
import type { StudentProgressRecord } from '../../types/dashboardActions';
import { dashboardActionStore } from '../../services/dashboardActionStore';

export function StudentModeShell() {
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [assignmentLessonKeys, setAssignmentLessonKeys] = useState<string[]>([]);
  const [lastAssignmentAt, setLastAssignmentAt] = useState<string | null>(null);
  const [studentProgress, setStudentProgress] = useState<StudentProgressRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const buildLessonKey = (lesson: LessonSummary) =>
    lesson.taskId ?? `${lesson.subject}::${lesson.grade}::${lesson.term}::${lesson.lessonTitle}`;

  const saveStudentProgress = (records: StudentProgressRecord[]) => {
    setStudentProgress(records);
    void dashboardActionStore.saveStudentProgress({ records });
  };

  const uniqueStrings = (items: string[]) => [...new Set(items.filter((item) => item.trim().length > 0))];

  const upsertProgressRecord = (
    lesson: LessonSummary,
    status: StudentProgressRecord['status'],
    completedStages: number,
    gameResult?: StudentGameResult,
  ) => {
    const nextRecord: StudentProgressRecord = {
      lessonKey: buildLessonKey(lesson),
      lessonTitle: lesson.lessonTitle,
      subject: lesson.subject,
      status,
      completedStages,
      updatedAt: new Date().toISOString(),
      ...(gameResult
        ? {
            gameScore: gameResult.score,
            gameRank: gameResult.rank,
            gameCompletedAt: gameResult.completedAt,
            gameKnowledgeBadges: gameResult.knowledgeBadges,
            gameMistakeTraps: gameResult.mistakeTraps,
            gameEnergyLeft: gameResult.energyLeft,
            gameComboBest: gameResult.comboBest,
            gameLevelCount: gameResult.levelCount,
          }
        : {}),
    };

    setStudentProgress((prev) => {
      const existing = prev.find((item) => item.lessonKey === nextRecord.lessonKey);
      const repairedTraps = uniqueStrings([
        ...(existing?.gameRepairedTraps ?? []),
        ...(gameResult?.repairedTraps ?? []),
      ]);
      const mergedMistakeTraps = gameResult
        ? uniqueStrings([
            ...(existing?.gameMistakeTraps ?? []).filter((trap) => !repairedTraps.includes(trap)),
            ...gameResult.mistakeTraps.filter((trap) => !repairedTraps.includes(trap)),
          ])
        : existing?.gameMistakeTraps;
      const mergedRecord = {
        ...existing,
        ...nextRecord,
        ...(gameResult
          ? {
              gameMistakeTraps: mergedMistakeTraps,
              gameRepairedTraps: repairedTraps,
            }
          : {}),
      };
      const others = prev.filter((item) => item.lessonKey !== nextRecord.lessonKey);
      const nextRecords = [...others, mergedRecord];
      void dashboardActionStore.saveStudentProgress({ records: nextRecords });
      return nextRecords;
    });
  };

  useEffect(() => {
    let cancelled = false;

    void Promise.all([
      loadLessonsFromDataSource(),
      dashboardActionStore.loadTeacherAssignment(),
      dashboardActionStore.loadStudentProgress(),
    ]).then(([loadedLessons, assignmentSnapshot, progressSnapshot]) => {
      if (cancelled) return;
      setLessons(loadedLessons);
      setAssignmentLessonKeys(assignmentSnapshot.lessonKeys);
      setLastAssignmentAt(assignmentSnapshot.lastPublishedAt);
      setStudentProgress(progressSnapshot.records);
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const assignedLessons = lessons.filter((lesson) => {
    const lessonKey = lesson.taskId ?? `${lesson.subject}::${lesson.grade}::${lesson.term}::${lesson.lessonTitle}`;
    return assignmentLessonKeys.includes(lessonKey);
  });

  const orderedLessons = assignedLessons.length > 0
    ? [...assignedLessons, ...lessons.filter((lesson) => !assignedLessons.includes(lesson))]
    : lessons;

  const { lessons: currentLessons, route, activeSubject, activeLesson, taskFlowState, actions } = useStudentTaskFlow(orderedLessons);

  if (isLoading || !activeLesson || !taskFlowState) {
    return <section className="panel-card"><p>学生端数据加载中…</p></section>;
  }

  if (route.name === 'lesson') {
    const activeProgressRecord = studentProgress.find((item) => item.lessonKey === buildLessonKey(activeLesson));
    return (
      <StudentLessonPage
        lesson={activeLesson}
        taskFlowState={taskFlowState}
        progressRecord={activeProgressRecord}
        onBack={actions.backToToday}
        onPathSelect={(mode) => {
          actions.selectPath(mode);
          upsertProgressRecord(activeLesson, 'in_progress', 0);
        }}
        onStageSelect={actions.selectStage}
        onCompleteStage={(stage: StageId) => {
          actions.completeStage(stage);
          upsertProgressRecord(activeLesson, stage === 2 ? 'completed' : 'in_progress', stage + 1);
        }}
        onEnterPrototype={(practiceFocus) => {
          actions.enterPrototype(practiceFocus);
          upsertProgressRecord(activeLesson, 'in_progress', Math.max(1, taskFlowState.completedStages.length));
        }}
      />
    );
  }

  if (route.name === 'prototype' && route.gameId) {
    return (
      <PrototypeGamePage
        lesson={activeLesson}
        gameId={route.gameId}
        practiceFocus={route.practiceFocus}
        onBack={actions.backToTasks}
        onComplete={(gameResult) => {
          actions.returnFromPrototype();
          upsertProgressRecord(activeLesson, 'in_progress', 2, gameResult);
        }}
      />
    );
  }

  return (
    <StudentTodayTasksPage
      lessons={currentLessons}
      activeSubject={activeSubject}
      activeLesson={activeLesson}
      taskFlowState={taskFlowState}
      assignedLessonKeys={assignmentLessonKeys}
      assignmentLessons={assignedLessons}
      studentProgressRecords={studentProgress}
      lastAssignmentAt={lastAssignmentAt}
      onSubjectChange={actions.selectSubject}
      onLessonChange={(lesson) => {
        actions.selectLesson(lesson);
        const existing = studentProgress.find((item) => item.lessonKey === buildLessonKey(lesson));
        if (!existing) {
          saveStudentProgress([
            ...studentProgress,
            {
              lessonKey: buildLessonKey(lesson),
              lessonTitle: lesson.lessonTitle,
              subject: lesson.subject,
              status: 'not_started',
              completedStages: 0,
              updatedAt: new Date().toISOString(),
            },
          ]);
        }
      }}
    />
  );
}
