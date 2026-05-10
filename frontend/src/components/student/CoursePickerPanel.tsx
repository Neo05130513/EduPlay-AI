import { useMemo, useState } from 'react';
import type { StudentProgressRecord } from '../../types/dashboardActions';
import type { LessonSummary } from '../../types/student';

interface CoursePickerPanelProps {
  lessons: LessonSummary[];
  activeSubject: string;
  activeLessonTitle: string;
  assignedLessonKeys: string[];
  studentProgressRecords: StudentProgressRecord[];
  onSubjectChange: (subject: string) => void;
  onLessonChange: (lesson: LessonSummary) => void;
}

function getAgeBand(grade: string) {
  if (grade.includes('一年级') || grade.includes('二年级')) return 'lower';
  if (grade.includes('三年级') || grade.includes('四年级')) return 'middle';
  return 'upper';
}

export function CoursePickerPanel({
  lessons,
  activeSubject,
  activeLessonTitle,
  assignedLessonKeys,
  studentProgressRecords,
  onSubjectChange,
  onLessonChange,
}: CoursePickerPanelProps) {
  const [keyword, setKeyword] = useState('');
  const [activeGrade, setActiveGrade] = useState('全部年级');
  const [activeTerm, setActiveTerm] = useState('全部学期');
  const subjects = [...new Set(lessons.map((lesson) => lesson.subject))];
  const gradeOptions = ['全部年级', ...new Set(lessons.map((lesson) => lesson.grade))];
  const termOptions = ['全部学期', ...new Set(lessons.map((lesson) => lesson.term))];

  const visibleLessons = useMemo(() => {
    const normalizedKeyword = keyword.trim();
    return lessons.filter((lesson) => {
      if (lesson.subject !== activeSubject) return false;
      if (activeGrade !== '全部年级' && lesson.grade !== activeGrade) return false;
      if (activeTerm !== '全部学期' && lesson.term !== activeTerm) return false;
      if (!normalizedKeyword) return true;
      const haystack = [lesson.lessonTitle, lesson.moduleTitle, ...(lesson.tags ?? [])].join(' ');
      return haystack.includes(normalizedKeyword);
    });
  }, [activeGrade, activeSubject, activeTerm, keyword, lessons]);

  const readyCount = visibleLessons.filter((lesson) => lesson.gameplayStatus === 'prototype_ready').length;
  const fullExperienceCount = visibleLessons.filter((lesson) => lesson.deliveryStatus === 'full_experience').length;

  const getPlayBadge = (lesson: LessonSummary) => {
    if (lesson.gameplayStatus !== 'prototype_ready') {
      return '稳定任务容器';
    }
    return lesson.prototypeKind === 'exclusive' ? '专属玩法' : '模板玩法';
  };

  const getAgePackText = (lesson: LessonSummary) => {
    const ageBand = getAgeBand(lesson.grade);
    if (ageBand === 'lower') return '探索包';
    if (ageBand === 'middle') return '推进包';
    return '挑战包';
  };

  return (
    <section className="panel-card">
      <div className="panel-head">
        <h2>① 先选学科，再选今天学的课</h2>
        <span>
          {visibleLessons.length} 节课 · {readyCount} 节已接玩法 · {fullExperienceCount} 节完整体验
        </span>
      </div>

      <div className="prototype-stage-card overview-meta-card course-premium-callout">
        <strong>新的学习流程</strong>
        <p>孩子选完课后，会进入这节课自己的独立学习页；学完再进入独立玩法页，完成后再自动返回课程页继续复盘。</p>
      </div>

      <div className="subject-row">
        {subjects.map((subject) => {
          const subjectCount = lessons.filter((lesson) => lesson.subject === subject).length;
          return (
            <button
              key={subject}
              type="button"
              className={`subject-pill ${subject === activeSubject ? 'active' : ''}`}
              onClick={() => onSubjectChange(subject)}
            >
              {subject} · {subjectCount}
            </button>
          );
        })}
      </div>

      <div className="lesson-filter-panel">
        <label className="lesson-search-box">
          <span>🔎 搜索课名 / 单元 / 标签</span>
          <input
            type="text"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="例如：加法、秋天、识字、图形"
          />
        </label>

        <div className="lesson-filter-row">
          <div className="subject-row compact-row">
            {gradeOptions.map((grade) => (
              <button
                key={grade}
                type="button"
                className={`subject-pill ${activeGrade === grade ? 'active' : ''}`}
                onClick={() => setActiveGrade(grade)}
              >
                {grade}
              </button>
            ))}
          </div>
          <div className="subject-row compact-row">
            {termOptions.map((term) => (
              <button
                key={term}
                type="button"
                className={`subject-pill ${activeTerm === term ? 'active' : ''}`}
                onClick={() => setActiveTerm(term)}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="panel-head compact top-gap">
        <span>当前筛中 {visibleLessons.length} 节课</span>
      </div>

      <div className="lesson-list">
        {visibleLessons.map((lesson) => {
          const lessonKey = lesson.taskId ?? `${lesson.subject}::${lesson.grade}::${lesson.term}::${lesson.lessonTitle}`;
          const isAssigned = assignedLessonKeys.includes(lessonKey);
          const progressRecord = studentProgressRecords.find((item) => item.lessonKey === lessonKey);

          return (
            <button
              type="button"
              key={`${lesson.taskId ?? lesson.lessonTitle}-${lesson.lessonTitle}`}
              className={`lesson-card ${lesson.lessonTitle === activeLessonTitle ? 'active' : ''}`}
              onClick={() => onLessonChange(lesson)}
            >
              <div className="panel-head compact lesson-card-topline">
                <small>
                  {lesson.grade}
                  {lesson.term} · {lesson.moduleTitle}
                </small>
                <span className={`track-pill ${lesson.gameplayStatus === 'prototype_ready' ? 'done' : ''}`}>
                  {getPlayBadge(lesson)}
                </span>
              </div>
              <strong>{lesson.lessonTitle}</strong>
              <p>{lesson.prototypeLabel ?? '核心任务玩法'} · {lesson.playTemplate ?? 'generic_task'}</p>
              <small>
                {getAgePackText(lesson)} · {lesson.sessionMinutes} 分钟 ·
                {lesson.deliveryStatus === 'full_experience' ? ' 可完整体验' : ' 可稳定展示'}
              </small>
              {isAssigned || progressRecord ? (
                <div className="dashboard-meta-list top-gap">
                  {isAssigned ? <span>已进入老师布置单</span> : null}
                  {progressRecord ? (
                    <span>
                      我的进度：
                      {progressRecord.status === 'completed'
                        ? '已完成'
                        : progressRecord.status === 'in_progress'
                          ? `进行中 · 已完成 ${progressRecord.completedStages}/3`
                          : '未开始'}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
