import type { LessonSummary, StudentTaskFlowState } from '../../types/student';
import type { StudentProgressRecord } from '../../types/dashboardActions';
import { CoursePickerPanel } from '../../components/student/CoursePickerPanel';

interface StudentTodayTasksPageProps {
  lessons: LessonSummary[];
  activeSubject: string;
  activeLesson: LessonSummary;
  taskFlowState: StudentTaskFlowState;
  assignedLessonKeys: string[];
  assignmentLessons: LessonSummary[];
  studentProgressRecords: StudentProgressRecord[];
  lastAssignmentAt: string | null;
  onSubjectChange: (subject: string) => void;
  onLessonChange: (lesson: LessonSummary) => void;
}

export function StudentTodayTasksPage({
  lessons,
  activeSubject,
  activeLesson,
  assignedLessonKeys,
  assignmentLessons,
  studentProgressRecords,
  lastAssignmentAt,
  onSubjectChange,
  onLessonChange,
}: StudentTodayTasksPageProps) {
  const lessonKeyFor = (lesson: LessonSummary) =>
    lesson.taskId ?? `${lesson.subject}::${lesson.grade}::${lesson.term}::${lesson.lessonTitle}`;
  const readyLessons = lessons.filter((lesson) => lesson.gameplayStatus === 'prototype_ready');
  const fullExperienceLessons = lessons.filter((lesson) => lesson.deliveryStatus === 'full_experience');
  const activeSubjectLessons = lessons.filter((lesson) => lesson.subject === activeSubject);
  const activeSubjectReadyLessons = activeSubjectLessons.filter((lesson) => lesson.gameplayStatus === 'prototype_ready');
  const completedCount = studentProgressRecords.filter((record) => record.status === 'completed').length;
  const inProgressCount = studentProgressRecords.filter((record) => record.status === 'in_progress').length;
  const recentProgressRecords = [...studentProgressRecords]
    .sort((a, b) => new Date(b.updatedAt ?? 0).getTime() - new Date(a.updatedAt ?? 0).getTime())
    .slice(0, 6);
  const progressLessons = recentProgressRecords
    .map((record) => {
      const matchedLesson = lessons.find((lesson) => lessonKeyFor(lesson) === record.lessonKey);
      return matchedLesson ? { record, lesson: matchedLesson } : null;
    })
    .filter((item): item is { record: StudentProgressRecord; lesson: LessonSummary } => Boolean(item));
  const resumableRecords = progressLessons.filter((item) => item.record.status === 'in_progress').slice(0, 3);
  const assignedCompletedCount = assignmentLessons.filter((lesson) => {
    const record = studentProgressRecords.find(
      (item) => item.lessonKey === lessonKeyFor(lesson)
    );
    return record?.status === 'completed';
  }).length;

  return (
    <main className="student-shell">
      <section className="hero-panel">
        <span className="eyebrow">STUDENT LEARNING JOURNEY</span>
        <h1>今日学习任务</h1>
        <p>
          从今天课堂学到的课次开始，完成“选课、定路径、闯三关、回流复盘、课程结算”的完整学习闭环。
        </p>
        <div className="summary-path-row hero-stats-row">
          <span className="summary-step done">📚 已纳入课次 {lessons.length}</span>
          <span className="summary-step done">🎮 已接玩法 {readyLessons.length}</span>
          <span className="summary-step done">🌟 完整体验 {fullExperienceLessons.length}</span>
          <span className="summary-step">✅ 我已完成 {completedCount}</span>
          <span className="summary-step">🚀 我在进行 {inProgressCount}</span>
          <span className="summary-step">🧭 当前学科 {activeSubjectReadyLessons.length}/{activeSubjectLessons.length}</span>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>我的学习进度</h2>
          <span>{completedCount} 节已完成 · {inProgressCount} 节进行中</span>
        </div>
        <div className="dashboard-meta-list">
          <span>老师布置完成率：{assignmentLessons.length > 0 ? `${assignedCompletedCount}/${assignmentLessons.length}` : '暂无布置'}</span>
          <span>当前选中课：{activeLesson.lessonTitle}</span>
          <span>继续建议：先完成老师已布置课，再探索课池里的新课。</span>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>继续上次学习</h2>
          <span>{resumableRecords.length > 0 ? `${resumableRecords.length} 节待继续` : '当前没有中断课次'}</span>
        </div>
        <div className="lesson-list dashboard-lesson-list">
          {resumableRecords.length > 0 ? (
            resumableRecords.map(({ lesson, record }) => (
              <button
                type="button"
                key={`${record.lessonKey}-resume`}
                className="lesson-card"
                onClick={() => onLessonChange(lesson)}
              >
                <small>{lesson.subject} · {lesson.grade}{lesson.term}</small>
                <strong>{lesson.lessonTitle}</strong>
                <p>{lesson.prototypeLabel ?? lesson.playTemplate ?? '课程任务'} · 已完成 {record.completedStages}/3 关</p>
                <div className="dashboard-meta-list">
                  <span>当前状态：进行中</span>
                  <span>最近学习：{record.updatedAt ? new Date(record.updatedAt).toLocaleString('zh-CN', { hour12: false }) : '暂无'}</span>
                  <span>点击后回到这节课继续推进</span>
                </div>
              </button>
            ))
          ) : (
            <div className="lesson-card">
              <strong>还没有需要继续的课</strong>
              <p>开始一节新课后，如果中途返回首页，这里会保留你的继续入口。</p>
            </div>
          )}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>老师已布置的学习单</h2>
          <span>{assignmentLessons.length} 节优先任务 · 最近下发 {lastAssignmentAt ?? '尚未同步'}</span>
        </div>
        <div className="lesson-list dashboard-lesson-list">
          {assignmentLessons.length > 0 ? (
            assignmentLessons.map((lesson) => (
              <button
                type="button"
                key={`${lesson.taskId ?? lesson.lessonTitle}-assigned`}
                className={`lesson-card ${lesson.lessonTitle === activeLesson.lessonTitle ? 'active' : ''}`}
                onClick={() => onLessonChange(lesson)}
              >
                <small>{lesson.subject} · {lesson.grade}{lesson.term}</small>
                <strong>{lesson.lessonTitle}</strong>
                <p>{lesson.prototypeLabel ?? lesson.playTemplate ?? '课程任务'} · {lesson.sessionMinutes} 分钟</p>
                <div className="dashboard-meta-list">
                  <span>教师优先级：已加入本次布置</span>
                  <span>交付状态：{lesson.deliveryStatus === 'full_experience' ? '可完整体验' : '可展示覆盖'}</span>
                  <span>
                    我的状态：
                    {(() => {
                      const record = studentProgressRecords.find(
                        (item) => item.lessonKey === lessonKeyFor(lesson)
                      );
                      return record?.status === 'completed' ? '已完成' : record?.status === 'in_progress' ? '进行中' : '未开始';
                    })()}
                  </span>
                </div>
              </button>
            ))
          ) : (
            <div className="lesson-card">
              <strong>今天还没有同步到教师布置单</strong>
              <p>你仍然可以先从下方课池自由选课，后续老师布置后会优先展示在这里。</p>
            </div>
          )}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>最近学习记录</h2>
          <span>{recentProgressRecords.length > 0 ? '真实记录会随着学习自动更新' : '开始学习后这里会出现记录'}</span>
        </div>
        <div className="lesson-list dashboard-lesson-list">
          {progressLessons.length > 0 ? (
            progressLessons.map(({ lesson, record }) => (
              <button
                type="button"
                key={`${record.lessonKey}-history`}
                className="lesson-card"
                onClick={() => onLessonChange(lesson)}
              >
                <small>{lesson.subject} · {lesson.grade}{lesson.term}</small>
                <strong>{lesson.lessonTitle}</strong>
                <p>
                  {record.status === 'completed'
                    ? '本课已经完整完成'
                    : record.status === 'in_progress'
                      ? '本课还在学习中'
                      : '本课已建立学习记录，等待开始'}
                </p>
                <div className="dashboard-meta-list">
                  <span>学习状态：{record.status === 'completed' ? '已完成' : record.status === 'in_progress' ? '进行中' : '未开始'}</span>
                  <span>完成关卡：{record.completedStages}/3</span>
                  {record.gameRank ? <span>游戏评级：{record.gameRank}</span> : null}
                  {typeof record.gameScore === 'number' ? <span>星能：{record.gameScore}</span> : null}
                  {record.gameKnowledgeBadges?.length ? <span>知识徽章：{record.gameKnowledgeBadges.slice(0, 2).join(' / ')}</span> : null}
                  {record.gameMistakeTraps?.length ? <span>待巩固：{record.gameMistakeTraps[0]}</span> : null}
                  {record.gameRepairedTraps?.length ? <span>已修复：{record.gameRepairedTraps[0]}</span> : null}
                  <span>更新时间：{record.updatedAt ? new Date(record.updatedAt).toLocaleString('zh-CN', { hour12: false }) : '暂无'}</span>
                </div>
              </button>
            ))
          ) : (
            <div className="lesson-card">
              <strong>还没有学习记录</strong>
              <p>你点开一节课、开始学习或完成某一关后，真实进度会保存在这里，刷新页面也不会丢。</p>
            </div>
          )}
        </div>
      </section>

      <CoursePickerPanel
        lessons={lessons}
        activeSubject={activeSubject}
        activeLessonTitle={activeLesson.lessonTitle}
        assignedLessonKeys={assignedLessonKeys}
        studentProgressRecords={studentProgressRecords}
        onSubjectChange={onSubjectChange}
        onLessonChange={onLessonChange}
      />
    </main>
  );
}
