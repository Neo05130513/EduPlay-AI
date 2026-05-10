import type { LessonSummary, StageId, StudentTaskFlowState } from '../../types/student';
import type { StudentProgressRecord } from '../../types/dashboardActions';
import { CourseOverviewPanel } from '../../components/student/CourseOverviewPanel';
import { TaskFlowPanel } from '../../components/student/TaskFlowPanel';
import { LessonSummaryView } from '../../components/student/LessonSummaryView';

interface StudentLessonPageProps {
  lesson: LessonSummary;
  taskFlowState: StudentTaskFlowState;
  progressRecord?: StudentProgressRecord;
  onBack: () => void;
  onPathSelect: (mode: 'learnFirst' | 'directStart') => void;
  onStageSelect: (stage: StageId) => void;
  onCompleteStage: (stage: StageId) => void;
  onEnterPrototype: (practiceFocus?: string) => void;
}

export function StudentLessonPage({
  lesson,
  taskFlowState,
  progressRecord,
  onBack,
  onPathSelect,
  onStageSelect,
  onCompleteStage,
  onEnterPrototype,
}: StudentLessonPageProps) {
  return (
    <main className="student-shell student-lesson-shell">
      <section className="hero-panel student-lesson-hero">
        <span className="eyebrow">LESSON WORLD / COURSE ENTRY</span>
        <h1>{lesson.lessonTitle}</h1>
        <p>
          {lesson.grade}
          {lesson.term} · {lesson.moduleTitle} · 进入这节课的独立学习页，先学内容，再进入专属玩法页，完成后再回到这里复盘。
        </p>
        <div className="summary-path-row hero-stats-row">
          <span className="summary-step done">📘 本课世界页</span>
          <span className="summary-step done">🎯 学习与任务分离展示</span>
          <span className="summary-step">🔁 游戏完成后自动回流这里</span>
        </div>
        <div className="action-row top-gap">
          <button type="button" className="secondary-btn" onClick={onBack}>
            返回选课页
          </button>
        </div>
      </section>

      <CourseOverviewPanel lesson={lesson} taskFlowState={taskFlowState} onPathSelect={onPathSelect} />
      <TaskFlowPanel
        lesson={lesson}
        taskFlowState={taskFlowState}
        onStageSelect={onStageSelect}
        onCompleteStage={onCompleteStage}
        onEnterPrototype={onEnterPrototype}
        progressRecord={progressRecord}
      />
      <LessonSummaryView taskFlowState={taskFlowState} lesson={lesson} progressRecord={progressRecord} />
    </main>
  );
}
