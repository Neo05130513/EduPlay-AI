import { useEffect, useMemo, useState } from 'react';
import type { LessonSummary } from '../../types/student';
import type { TeacherDashboardStats } from '../../types/app';
import type { IssueHandlingRecord, IssueHandlingStatus, StudentProgressRecord } from '../../types/dashboardActions';
import { dashboardActionStore } from '../../services/dashboardActionStore';

interface TeacherDashboardPageProps { stats: TeacherDashboardStats }
type DeliveryFilter = 'all' | 'full_experience' | 'showcase';
type GameplayFilter = 'all' | 'exclusive' | 'template' | 'placeholder';
type ExecutionFilter = 'all' | 'completed' | 'in_progress' | 'not_started';
type HandlingFilter = 'all' | IssueHandlingStatus | 'overdue';
type OwnerFilter = 'all' | string;

function isIssueOverdue(record: IssueHandlingRecord): boolean {
  if (record.status === 'resolved' || !record.updatedAt) return false;
  return Date.now() - new Date(record.updatedAt).getTime() > 24 * 60 * 60 * 1000;
}

function formatDurationHours(startAt: string | null | undefined, endAt: string | null | undefined): string {
  if (!startAt || !endAt) return '暂无';
  const diff = new Date(endAt).getTime() - new Date(startAt).getTime();
  if (diff <= 0) return '<1h';
  const hours = diff / (1000 * 60 * 60);
  return `${hours < 1 ? '<1' : Math.round(hours)}h`;
}

function incrementCounter(counter: Record<string, number>, key: string) {
  counter[key] = (counter[key] ?? 0) + 1;
}

export function TeacherDashboardPage({ stats }: TeacherDashboardPageProps) {
  const [activeSubject, setActiveSubject] = useState(stats.groupedLessons[0]?.subject ?? '全部');
  const [activeGrade, setActiveGrade] = useState('全部');
  const [activeTerm, setActiveTerm] = useState('全部');
  const [deliveryFilter, setDeliveryFilter] = useState<DeliveryFilter>('all');
  const [gameplayFilter, setGameplayFilter] = useState<GameplayFilter>('all');
  const [executionFilter, setExecutionFilter] = useState<ExecutionFilter>('all');
  const [assignmentLessonKeys, setAssignmentLessonKeys] = useState<string[]>([]);
  const [lastAssignmentAt, setLastAssignmentAt] = useState<string | null>(null);
  const [studentProgressRecords, setStudentProgressRecords] = useState<StudentProgressRecord[]>(stats.studentProgressRecords);
  const [issueHandlingRecords, setIssueHandlingRecords] = useState<IssueHandlingRecord[]>([]);
  const [handlingFilter, setHandlingFilter] = useState<HandlingFilter>('all');
  const [ownerFilter, setOwnerFilter] = useState<OwnerFilter>('all');
  const [hasHydrated, setHasHydrated] = useState(false);

  const buildLessonKey = (lesson: LessonSummary) =>
    lesson.taskId ?? `${lesson.subject}::${lesson.grade}::${lesson.term}::${lesson.lessonTitle}`;

  const gradeOptions = useMemo(() => ['全部', ...new Set(stats.lessonPool.map((lesson) => lesson.grade))], [stats.lessonPool]);
  const termOptions = useMemo(() => ['全部', ...new Set(stats.lessonPool.map((lesson) => lesson.term))], [stats.lessonPool]);
  const progressByLessonKey = new Map(studentProgressRecords.map((record) => [record.lessonKey, record]));

  const filteredLessons = useMemo(() => {
    const baseLessons = activeSubject === '全部'
      ? stats.lessonPool
      : stats.groupedLessons.find((group) => group.subject === activeSubject)?.lessons ?? [];

    return baseLessons.filter((lesson) => {
      const gradeMatch = activeGrade === '全部' || lesson.grade === activeGrade;
      const termMatch = activeTerm === '全部' || lesson.term === activeTerm;
      const deliveryMatch = deliveryFilter === 'all'
        || (deliveryFilter === 'full_experience' && lesson.deliveryStatus === 'full_experience')
        || (deliveryFilter === 'showcase' && lesson.deliveryStatus === 'showcase');
      const gameplayMatch = gameplayFilter === 'all'
        || (gameplayFilter === 'exclusive' && lesson.prototypeKind === 'exclusive')
        || (gameplayFilter === 'template' && lesson.prototypeKind === 'template')
        || (gameplayFilter === 'placeholder' && lesson.gameplayStatus !== 'prototype_ready');
      const progress = progressByLessonKey.get(buildLessonKey(lesson));
      const executionMatch = executionFilter === 'all'
        || (executionFilter === 'completed' && progress?.status === 'completed')
        || (executionFilter === 'in_progress' && progress?.status === 'in_progress')
        || (executionFilter === 'not_started' && (!progress || progress.status === 'not_started'));
      return gradeMatch && termMatch && deliveryMatch && gameplayMatch && executionMatch;
    });
  }, [activeGrade, activeSubject, activeTerm, deliveryFilter, executionFilter, gameplayFilter, progressByLessonKey, stats.groupedLessons, stats.lessonPool]);

  const followUpStudents = stats.studentSnapshots.flatMap((group) =>
    group.students.filter((student) => student.riskLevel !== '低').map((student) => ({ ...student, className: group.className }))
  );
  const assignmentLessons = stats.lessonPool.filter((lesson) => assignmentLessonKeys.includes(buildLessonKey(lesson)));
  const fullExperienceCount = stats.lessonPool.filter((lesson) => lesson.deliveryStatus === 'full_experience').length;
  const showcaseCount = stats.lessonPool.filter((lesson) => lesson.deliveryStatus === 'showcase').length;
  const placeholderCount = stats.lessonPool.filter((lesson) => lesson.gameplayStatus !== 'prototype_ready').length;

  useEffect(() => {
    let active = true;
    void Promise.all([
      dashboardActionStore.loadTeacherAssignment(),
      dashboardActionStore.loadStudentProgress(),
      dashboardActionStore.loadIssueHandling(),
    ]).then(([assignmentSnapshot, progressSnapshot, handlingSnapshot]) => {
      if (!active) return;
      setAssignmentLessonKeys(assignmentSnapshot.lessonKeys);
      setLastAssignmentAt(assignmentSnapshot.lastPublishedAt);
      setStudentProgressRecords(progressSnapshot.records);
      setIssueHandlingRecords(handlingSnapshot.records);
      setHasHydrated(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    void dashboardActionStore.saveTeacherAssignment({ lessonKeys: assignmentLessonKeys, lastPublishedAt: lastAssignmentAt });
  }, [assignmentLessonKeys, hasHydrated, lastAssignmentAt]);

  const toggleAssignmentLesson = (lesson: LessonSummary) => {
    const key = buildLessonKey(lesson);
    setAssignmentLessonKeys((prev) => prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]);
  };

  const publishAssignment = () => {
    if (assignmentLessonKeys.length === 0) return;
    const now = new Date();
    setLastAssignmentAt(`${now.toLocaleDateString('zh-CN')} ${now.toLocaleTimeString('zh-CN', { hour12: false })}`);
  };

  const updateIssueHandling = (itemKey: string, status: IssueHandlingStatus, owner: string) => {
    setIssueHandlingRecords((prev) => {
      const existing = prev.find((item) => item.itemKey === itemKey);
      const now = new Date().toISOString();
      const nextRecord: IssueHandlingRecord = {
        itemKey,
        status,
        owner,
        note:
          status === 'resolved'
            ? '教师已完成跟进'
            : status === 'reopened'
              ? '问题复发，已重新打开'
              : status === 'in_progress'
                ? '教师处理中'
                : '待教师跟进',
        updatedAt: now,
        resolvedAt: status === 'resolved' ? now : existing?.resolvedAt ?? null,
        reopenedAt: status === 'reopened' ? now : existing?.reopenedAt ?? null,
        reopenCount:
          status === 'reopened'
            ? (existing?.reopenCount ?? 0) + 1
            : existing?.reopenCount ?? 0,
      };
      const next = [...prev.filter((item) => item.itemKey !== itemKey), nextRecord];
      void dashboardActionStore.saveIssueHandling({ records: next });
      return next;
    });
  };

  const assignIssueOwner = (itemKey: string, owner: string) => {
    setIssueHandlingRecords((prev) => {
      const existing = prev.find((item) => item.itemKey === itemKey);
      const nextRecord: IssueHandlingRecord = {
        itemKey,
        status: existing?.status ?? 'pending',
        owner,
        note: existing?.note ?? '已分配跟进人',
        updatedAt: new Date().toISOString(),
        resolvedAt: existing?.resolvedAt ?? null,
        reopenedAt: existing?.reopenedAt ?? null,
        reopenCount: existing?.reopenCount ?? 0,
      };
      const next = [...prev.filter((item) => item.itemKey !== itemKey), nextRecord];
      void dashboardActionStore.saveIssueHandling({ records: next });
      return next;
    });
  };

  const assignmentCompletionSummary = {
    completed: assignmentLessons.filter((lesson) => progressByLessonKey.get(buildLessonKey(lesson))?.status === 'completed').length,
    inProgress: assignmentLessons.filter((lesson) => progressByLessonKey.get(buildLessonKey(lesson))?.status === 'in_progress').length,
    notStarted: assignmentLessons.filter((lesson) => !progressByLessonKey.get(buildLessonKey(lesson)) || progressByLessonKey.get(buildLessonKey(lesson))?.status === 'not_started').length,
  };
  const teacherRiskList = {
    stalledLessons: assignmentLessons
      .filter((lesson) => {
        const progress = progressByLessonKey.get(buildLessonKey(lesson));
        return !progress || progress.status === 'not_started';
      })
      .slice(0, 6),
    slowProgressLessons: assignmentLessons
      .filter((lesson) => {
        const progress = progressByLessonKey.get(buildLessonKey(lesson));
        return progress?.status === 'in_progress' && (progress.completedStages ?? 0) <= 1;
      })
      .slice(0, 6),
  };
  const misconceptionInsightCards = useMemo(() => {
    const lessonByKey = new Map(stats.lessonPool.map((lesson) => [buildLessonKey(lesson), lesson]));
    return studentProgressRecords
      .map((record) => {
        const lesson = lessonByKey.get(record.lessonKey);
        const pendingCounter: Record<string, number> = {};
        const repairedCounter: Record<string, number> = {};
        (record.gameMistakeTraps ?? []).forEach((trap) => incrementCounter(pendingCounter, trap));
        (record.gameRepairedTraps ?? []).forEach((trap) => incrementCounter(repairedCounter, trap));
        const pendingItems = Object.entries(pendingCounter).sort((a, b) => b[1] - a[1]);
        const repairedItems = Object.entries(repairedCounter).sort((a, b) => b[1] - a[1]);
        const pendingCount = pendingItems.reduce((sum, [, count]) => sum + count, 0);
        const repairedCount = repairedItems.reduce((sum, [, count]) => sum + count, 0);
        const total = pendingCount + repairedCount;
        return {
          lessonKey: record.lessonKey,
          lessonTitle: lesson?.lessonTitle ?? record.lessonTitle,
          subject: lesson?.subject ?? record.subject,
          grade: lesson?.grade ?? '',
          term: lesson?.term ?? '',
          gameRank: record.gameRank,
          gameScore: record.gameScore,
          pendingItems,
          repairedItems,
          pendingCount,
          repairedCount,
          repairRate: total > 0 ? Math.round((repairedCount / total) * 100) : 0,
          updatedAt: record.updatedAt,
        };
      })
      .filter((item) => item.pendingCount > 0 || item.repairedCount > 0)
      .sort((a, b) => b.pendingCount - a.pendingCount || b.repairedCount - a.repairedCount);
  }, [stats.lessonPool, studentProgressRecords]);
  const misconceptionSummary = {
    lessonCount: misconceptionInsightCards.length,
    pending: misconceptionInsightCards.reduce((sum, item) => sum + item.pendingCount, 0),
    repaired: misconceptionInsightCards.reduce((sum, item) => sum + item.repairedCount, 0),
  };
  const misconceptionRepairRate =
    misconceptionSummary.pending + misconceptionSummary.repaired > 0
      ? `${Math.round((misconceptionSummary.repaired / (misconceptionSummary.pending + misconceptionSummary.repaired)) * 100)}%`
      : '暂无';
  const teacherIssueCards = [
    ...teacherRiskList.stalledLessons.map((lesson) => ({
      key: `teacher-stalled-${buildLessonKey(lesson)}`,
      subject: lesson.subject,
      title: lesson.lessonTitle,
      description: '已进入教师布置单，但学生端尚未启动。',
      actions: ['课堂再次点名进入', '学生端优先展示此课'],
    })),
    ...teacherRiskList.slowProgressLessons.map((lesson) => ({
      key: `teacher-slow-${buildLessonKey(lesson)}`,
      subject: lesson.subject,
      title: lesson.lessonTitle,
      description: '学生已开始，但当前仍停留在前两关，建议老师重点追踪。',
      actions: ['课堂内补充提示', '课后定向提醒'],
    })),
  ].map((item) => {
    const handling = issueHandlingRecords.find((record) => record.itemKey === item.key);
    const isRecurring = Boolean(handling?.resolvedAt);
    const isReopened = handling?.status === 'reopened';
    return {
      ...item,
      handling,
      isRecurring,
      isReopened,
    };
  });
  const deliveryOptions: Array<{ key: DeliveryFilter; label: string }> = [
    { key: 'all', label: `全部成熟度 · ${stats.lessonPool.length}` },
    { key: 'full_experience', label: `完整体验 · ${fullExperienceCount}` },
    { key: 'showcase', label: `展示覆盖 · ${showcaseCount}` },
  ];
  const recentHandlingTimeline = [...issueHandlingRecords]
    .filter((record) => record.itemKey.startsWith('teacher-'))
    .sort((a, b) => new Date(b.updatedAt ?? 0).getTime() - new Date(a.updatedAt ?? 0).getTime())
    .slice(0, 6);
  const overdueHandlingItems = issueHandlingRecords.filter((record) => {
    if (!record.itemKey.startsWith('teacher-')) return false;
    return isIssueOverdue(record);
  });
  const filteredTeacherIssueCards = teacherIssueCards.filter((item) => {
    const handling = issueHandlingRecords.find((record) => record.itemKey === item.key);
    const ownerMatch = ownerFilter === 'all' || (handling?.owner ?? '未分配') === ownerFilter;
    if (!ownerMatch) return false;
    if (handlingFilter === 'all') return true;
    if (handlingFilter === 'overdue') {
      return overdueHandlingItems.some((record) => record.itemKey === item.key);
    }
    return (handling?.status ?? 'pending') === handlingFilter;
  });
  const ownerSummary = [...new Set(teacherIssueCards.map((item) => item.handling?.owner ?? '未分配'))].map((owner) => ({
    owner,
    total: teacherIssueCards.filter((item) => (item.handling?.owner ?? '未分配') === owner).length,
    overdue: teacherIssueCards.filter((item) => (item.handling?.owner ?? '未分配') === owner && overdueHandlingItems.some((record) => record.itemKey === item.key)).length,
    reopened: teacherIssueCards.filter((item) => (item.handling?.owner ?? '未分配') === owner && item.handling?.status === 'reopened').length,
  }));
  const ownerEfficiencySummary = ownerSummary.map((item) => {
    const ownerRecords = teacherIssueCards
      .filter((issue) => (issue.handling?.owner ?? '未分配') === item.owner)
      .map((issue) => issue.handling)
      .filter((record): record is IssueHandlingRecord => Boolean(record));
    const resolvedRecords = ownerRecords.filter((record) => record.status === 'resolved' && record.resolvedAt);
    const averageHours = resolvedRecords.length > 0
      ? Math.round(
        resolvedRecords.reduce((sum, record) => sum + (new Date(record.resolvedAt ?? record.updatedAt ?? 0).getTime() - new Date(record.updatedAt ?? 0).getTime()), 0)
          / resolvedRecords.length
          / (1000 * 60 * 60),
      )
      : null;
    const resolutionRate = item.total > 0 ? `${Math.round((resolvedRecords.length / item.total) * 100)}%` : '0%';
    return {
      ...item,
      averageHoursLabel: averageHours === null ? '暂无' : `${Math.max(averageHours, 1)}h`,
      resolutionRate,
    };
  });
  const handlingSummary = {
    pending: teacherIssueCards.filter((item) => (item.handling?.status ?? 'pending') === 'pending').length,
    inProgress: teacherIssueCards.filter((item) => item.handling?.status === 'in_progress').length,
    resolved: teacherIssueCards.filter((item) => item.handling?.status === 'resolved').length,
    overdue: teacherIssueCards.filter((item) => overdueHandlingItems.some((record) => record.itemKey === item.key)).length,
    reopened: teacherIssueCards.filter((item) => item.handling?.status === 'reopened').length,
    recurring: teacherIssueCards.filter((item) => item.isRecurring).length,
  };
  const weeklyTeacherRecords = issueHandlingRecords.filter((record) => {
    if (!record.itemKey.startsWith('teacher-') || !record.updatedAt) return false;
    return Date.now() - new Date(record.updatedAt).getTime() <= 7 * 24 * 60 * 60 * 1000;
  });
  const weeklyTeacherReview = {
    newFollowUps: teacherIssueCards.filter((item) => !item.handling).length,
    resolved: weeklyTeacherRecords.filter((record) => record.status === 'resolved').length,
    reopened: weeklyTeacherRecords.filter((record) => record.status === 'reopened').length,
    topRiskOwner:
      ownerSummary.slice().sort((a, b) => (b.overdue + b.reopened) - (a.overdue + a.reopened))[0]?.owner ?? '暂无',
    mostStableOwner:
      ownerEfficiencySummary.slice().sort((a, b) => (b.overdue === a.overdue ? parseInt(b.resolutionRate, 10) - parseInt(a.resolutionRate, 10) : a.overdue - b.overdue))[0]?.owner ?? '暂无',
  };
  const gameplayOptions: Array<{ key: GameplayFilter; label: string }> = [
    { key: 'all', label: `全部承接 · ${stats.lessonPool.length}` },
    { key: 'exclusive', label: `专属样板 · ${stats.lessonPool.filter((lesson) => lesson.prototypeKind === 'exclusive').length}` },
    { key: 'template', label: `模板玩法 · ${stats.lessonPool.filter((lesson) => lesson.prototypeKind === 'template').length}` },
    { key: 'placeholder', label: `待增强 · ${placeholderCount}` },
  ];

  return (
    <main className="student-shell dashboard-shell teacher-dashboard-shell">
      <section className="hero-panel teacher-hero">
        <span className="eyebrow">TEACHER / WEEKLY DELIVERY PANEL</span>
        <h1>教师端本周交付面板</h1>
        <p>教师端现在不仅能展示演示样板，还能面向全量课池筛课、区分成熟度，并说明哪些课适合直接试用、哪些课更适合做覆盖讲解。</p>
        <div className="dashboard-meta-list top-gap">{stats.talkingPoints.map((point) => <span key={point}>说明：{point}</span>)}</div>
      </section>

      <section className="panel-card dashboard-grid-4">
        <div className="warehouse-stat teacher-kpi-card"><strong>{stats.totalLessons}</strong><span>当前可筛选总课次</span></div>
        <div className="warehouse-stat teacher-kpi-card"><strong>{fullExperienceCount}</strong><span>可完整体验课次</span></div>
        <div className="warehouse-stat teacher-kpi-card"><strong>{showcaseCount}</strong><span>展示覆盖课次</span></div>
        <div className="warehouse-stat teacher-kpi-card"><strong>{placeholderCount}</strong><span>待增强课次</span></div>
      </section>

      <section className="panel-card dashboard-grid-4">
        <div className="warehouse-stat teacher-kpi-card"><strong>{assignmentLessons.length}</strong><span>已布置课次</span></div>
        <div className="warehouse-stat teacher-kpi-card"><strong>{assignmentCompletionSummary.completed}</strong><span>学生已完成</span></div>
        <div className="warehouse-stat teacher-kpi-card"><strong>{assignmentCompletionSummary.inProgress}</strong><span>学生进行中</span></div>
        <div className="warehouse-stat teacher-kpi-card"><strong>{assignmentCompletionSummary.notStarted}</strong><span>学生未开始</span></div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>班级错因追踪面板</h2><span>按课程聚合学生游戏里的待巩固与已修复错因</span></div>
        <div className="dashboard-grid-4">
          <div className="warehouse-stat teacher-kpi-card"><strong>{misconceptionSummary.lessonCount}</strong><span>有错因记录课次</span></div>
          <div className="warehouse-stat teacher-kpi-card"><strong>{misconceptionSummary.pending}</strong><span>待巩固错因</span></div>
          <div className="warehouse-stat teacher-kpi-card"><strong>{misconceptionSummary.repaired}</strong><span>已修复错因</span></div>
          <div className="warehouse-stat teacher-kpi-card"><strong>{misconceptionRepairRate}</strong><span>错因修复率</span></div>
        </div>
        <div className="lesson-list dashboard-lesson-list top-gap">
          {misconceptionInsightCards.length > 0 ? misconceptionInsightCards.slice(0, 8).map((item) => (
            <div key={`${item.lessonKey}-misconception`} className="lesson-card">
              <small>{item.subject} · {item.grade}{item.term}</small>
              <strong>{item.lessonTitle}</strong>
              <p>{item.pendingCount > 0 ? `优先跟进：${item.pendingItems[0]?.[0]}` : '当前错因已完成专项修复'}</p>
              <div className="dashboard-meta-list">
                <span>待巩固：{item.pendingCount}</span>
                <span>已修复：{item.repairedCount}</span>
                <span>修复率：{item.repairRate}%</span>
                {item.gameRank ? <span>最近评级：{item.gameRank}</span> : null}
                {typeof item.gameScore === 'number' ? <span>最近星能：{item.gameScore}</span> : null}
                {item.updatedAt ? <span>更新时间：{new Date(item.updatedAt).toLocaleString('zh-CN', { hour12: false })}</span> : null}
              </div>
              <div className="dashboard-meta-list top-gap">
                {item.pendingItems.slice(0, 3).map(([trap, count]) => <span key={`${item.lessonKey}-${trap}-pending`}>待巩固：{trap} · {count}</span>)}
                {item.repairedItems.slice(0, 3).map(([trap, count]) => <span key={`${item.lessonKey}-${trap}-repaired`}>已修复：{trap} · {count}</span>)}
              </div>
            </div>
          )) : (
            <div className="lesson-card">
              <small>暂无错因数据</small>
              <strong>等待学生完成核心玩法</strong>
              <p>学生完成游戏并进入复盘后，这里会自动聚合待巩固与已修复错因。</p>
            </div>
          )}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>老师本周怎么用</h2><span>先筛完整体验池做试用，再用展示覆盖池说明课程宽度</span></div>
        <div className="task-stage-list teacher-guidance-grid">
          {stats.assignmentChecklist.map((item) => <div key={item} className="prototype-stage-card"><strong>布置建议</strong><p>{item}</p></div>)}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>教师全量筛课台</h2><span>按学科 / 年级 / 学期 / 成熟度快速切换，适配全量内容试用</span></div>
        <div className="dashboard-filter-stack">
          <div className="subject-row dashboard-filter-row">
            <button type="button" className={`subject-pill ${activeSubject === '全部' ? 'active' : ''}`} onClick={() => setActiveSubject('全部')}>全部学科 · {stats.lessonPool.length}</button>
            {stats.groupedLessons.map((group) => <button key={group.subject} type="button" className={`subject-pill ${activeSubject === group.subject ? 'active' : ''}`} onClick={() => setActiveSubject(group.subject)}>{group.subject} · {group.lessons.length}</button>)}
          </div>
          <div className="subject-row dashboard-filter-row compact-row">{gradeOptions.map((grade) => <button key={grade} type="button" className={`subject-pill ${activeGrade === grade ? 'active' : ''}`} onClick={() => setActiveGrade(grade)}>{grade}</button>)}</div>
          <div className="subject-row dashboard-filter-row compact-row">{termOptions.map((term) => <button key={term} type="button" className={`subject-pill ${activeTerm === term ? 'active' : ''}`} onClick={() => setActiveTerm(term)}>{term}</button>)}</div>
          <div className="subject-row dashboard-filter-row compact-row">{deliveryOptions.map((item) => <button key={item.key} type="button" className={`subject-pill ${deliveryFilter === item.key ? 'active' : ''}`} onClick={() => setDeliveryFilter(item.key)}>{item.label}</button>)}</div>
          <div className="subject-row dashboard-filter-row compact-row">{gameplayOptions.map((item) => <button key={item.key} type="button" className={`subject-pill ${gameplayFilter === item.key ? 'active' : ''}`} onClick={() => setGameplayFilter(item.key)}>{item.label}</button>)}</div>
          <div className="subject-row dashboard-filter-row compact-row">
            {[
              { key: 'all', label: `全部执行 · ${assignmentLessons.length}` },
              { key: 'completed', label: `已完成 · ${assignmentCompletionSummary.completed}` },
              { key: 'in_progress', label: `进行中 · ${assignmentCompletionSummary.inProgress}` },
              { key: 'not_started', label: `未开始 · ${assignmentCompletionSummary.notStarted}` },
            ].map((item) => <button key={item.key} type="button" className={`subject-pill ${executionFilter === item.key ? 'active' : ''}`} onClick={() => setExecutionFilter(item.key as ExecutionFilter)}>{item.label}</button>)}
          </div>
        </div>
        <div className="panel-head compact"><span>当前命中 {filteredLessons.length} 节课，可直接加入教师布置清单</span></div>
        <div className="lesson-list dashboard-lesson-list">
          {filteredLessons.map((lesson) => <div key={`${lesson.taskId ?? lesson.lessonTitle}-${lesson.lessonTitle}`} className="lesson-card">
            <small>{lesson.subject} · {lesson.grade}{lesson.term} · {lesson.moduleTitle}</small>
            <strong>{lesson.lessonTitle}</strong>
            <p>{lesson.gameplayStatus !== 'prototype_ready' ? '待增强承接' : lesson.prototypeKind === 'exclusive' ? '专属样板玩法' : '模板玩法承接'}</p>
            <div className="dashboard-meta-list">
              <span>交付状态：{lesson.deliveryStatus === 'full_experience' ? '可完整体验' : '可展示覆盖'}</span>
              <span>核心承接：{lesson.prototypeLabel ?? lesson.playTemplate ?? '待补充'}</span>
              <span>学习目标：{lesson.learningGoals.slice(0, 2).join(' / ')}</span>
            </div>
            <div className="action-row top-gap"><button type="button" className={assignmentLessonKeys.includes(buildLessonKey(lesson)) ? 'secondary-btn' : 'primary-btn'} onClick={() => toggleAssignmentLesson(lesson)}>{assignmentLessonKeys.includes(buildLessonKey(lesson)) ? '移出布置清单' : '加入布置清单'}</button></div>
          </div>)}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>本周复盘看板</h2><span>把本周跟进变化、处理结果和负责人表现浓缩成一页复盘</span></div>
        <div className="dashboard-grid-4">
          <div className="warehouse-stat teacher-kpi-card"><strong>{weeklyTeacherReview.newFollowUps}</strong><span>本周新增跟进</span></div>
          <div className="warehouse-stat teacher-kpi-card"><strong>{weeklyTeacherReview.resolved}</strong><span>本周已处理</span></div>
          <div className="warehouse-stat teacher-kpi-card"><strong>{weeklyTeacherReview.reopened}</strong><span>本周重新打开</span></div>
          <div className="warehouse-stat teacher-kpi-card"><strong>{weeklyTeacherReview.topRiskOwner}</strong><span>当前最高风险负责人</span></div>
        </div>
        <div className="dashboard-meta-list top-gap"><span>本周最稳定负责人：{weeklyTeacherReview.mostStableOwner}</span><span>建议：优先回看超时项和重开项集中的负责人。</span></div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>教师重点跟进清单</h2><span>优先盯住未启动课和推进缓慢课，快速决定催办动作</span></div>
        <div className="dashboard-meta-list"><span>待处理：{handlingSummary.pending}</span><span>处理中：{handlingSummary.inProgress}</span><span>已处理：{handlingSummary.resolved}</span><span>重新打开：{handlingSummary.reopened}</span><span>复发问题：{handlingSummary.recurring}</span><span>超时项：{handlingSummary.overdue}</span></div>
        <div className="subject-row dashboard-filter-row compact-row top-gap">
          {[
            { key: 'all', label: '全部问题' },
            { key: 'pending', label: `待处理 · ${handlingSummary.pending}` },
            { key: 'in_progress', label: `处理中 · ${handlingSummary.inProgress}` },
            { key: 'resolved', label: `已处理 · ${handlingSummary.resolved}` },
            { key: 'overdue', label: `超时项 · ${handlingSummary.overdue}` },
          ].map((item) => <button key={item.key} type="button" className={`subject-pill ${handlingFilter === item.key ? 'active' : ''}`} onClick={() => setHandlingFilter(item.key as HandlingFilter)}>{item.label}</button>)}
        </div>
        <div className="subject-row dashboard-filter-row compact-row top-gap">
          {['all', ...ownerSummary.map((item) => item.owner)].map((owner) => <button key={owner} type="button" className={`subject-pill ${ownerFilter === owner ? 'active' : ''}`} onClick={() => setOwnerFilter(owner as OwnerFilter)}>{owner === 'all' ? '全部负责人' : owner}</button>)}
        </div>
        <div className="lesson-list dashboard-lesson-list">
          {filteredTeacherIssueCards.map((item) => (
            <div key={item.key} className="lesson-card">
              <small>{item.subject}</small>
              <strong>{item.title}</strong>
              <p>{item.description}</p>
              <div className="dashboard-meta-list"><span>建议动作：{item.actions[0]}</span><span>建议动作：{item.actions[1]}</span><span>处理状态：{item.handling?.status ?? 'pending'}</span><span>负责人：{item.handling?.owner ?? '未分配'}</span>{item.isRecurring ? <span>复发次数：{item.handling?.reopenCount ?? 0}</span> : null}{item.isReopened ? <span>当前已重新打开</span> : null}</div>
              <div className="action-row top-gap"><button type="button" className="secondary-btn" onClick={() => assignIssueOwner(item.key, '班主任')}>指派班主任</button><button type="button" className="secondary-btn" onClick={() => assignIssueOwner(item.key, '学科老师')}>指派学科老师</button><button type="button" className="secondary-btn" onClick={() => updateIssueHandling(item.key, 'in_progress', item.handling?.owner ?? '教师端')}>标记处理中</button><button type="button" className="secondary-btn" onClick={() => updateIssueHandling(item.key, 'reopened', item.handling?.owner ?? '教师端')}>重新打开</button><button type="button" className="primary-btn" onClick={() => updateIssueHandling(item.key, 'resolved', item.handling?.owner ?? '教师端')}>标记已处理</button></div>
            </div>
          ))}
          {filteredTeacherIssueCards.length === 0 ? (
            <div className="lesson-card">
              <small>当前筛选下没有问题</small>
              <strong>问题池为空</strong>
              <p>可以切换状态筛选查看其他问题，或继续观察新风险。</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>负责人负载概览</h2><span>直接看到谁手上重点课最多、谁有超时项和重开项</span></div>
        <div className="lesson-list dashboard-lesson-list">
          {ownerSummary.map((item) => (
            <div key={`${item.owner}-owner-summary`} className="lesson-card">
              <small>{item.owner}</small>
              <strong>{item.total} 个问题</strong>
              <div className="dashboard-meta-list"><span>超时项：{item.overdue}</span><span>重开项：{item.reopened}</span></div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>负责人效率看板</h2><span>轻量评估每位跟进人的处理效率、超时控制和重开控制</span></div>
        <div className="lesson-list dashboard-lesson-list">
          {ownerEfficiencySummary.map((item) => (
            <div key={`${item.owner}-efficiency`} className="lesson-card">
              <small>{item.owner}</small>
              <strong>解决率 {item.resolutionRate}</strong>
              <div className="dashboard-meta-list"><span>平均处理时长：{item.averageHoursLabel}</span><span>超时项：{item.overdue}</span><span>重开项：{item.reopened}</span></div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>问题处理时间线</h2><span>最近的催办动作会沉淀在这里，便于老师回看是否真的处理过</span></div>
        <div className="task-stage-list">
          {recentHandlingTimeline.length > 0 ? recentHandlingTimeline.map((record) => (
            <div key={`${record.itemKey}-timeline`} className="prototype-stage-card">
              <strong>{record.itemKey}</strong>
              <div className="dashboard-meta-list top-gap">
                <span>状态：{record.status}</span>
                <span>处理人：{record.owner ?? '未记录'}</span>
                <span>更新时间：{record.updatedAt ? new Date(record.updatedAt).toLocaleString('zh-CN', { hour12: false }) : '暂无'}</span>
                <span>备注：{record.note ?? '暂无备注'}</span>
                {record.reopenCount ? <span>复发次数：{record.reopenCount}</span> : null}
                {record.reopenedAt ? <span>最近重开：{new Date(record.reopenedAt).toLocaleString('zh-CN', { hour12: false })}</span> : null}
              </div>
            </div>
          )) : <div className="prototype-stage-card"><strong>还没有处理记录</strong><p>先对上方重点课标记处理中或已处理，这里会自动沉淀时间线。</p></div>}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>超时未处理提示</h2><span>超过 24 小时仍未处理完的问题，建议老师优先回看</span></div>
        <div className="lesson-list dashboard-lesson-list">
          {overdueHandlingItems.length > 0 ? overdueHandlingItems.map((record) => (
            <div key={`${record.itemKey}-overdue`} className="lesson-card">
              <small>超时未处理</small>
              <strong>{record.itemKey}</strong>
              <div className="dashboard-meta-list"><span>当前状态：{record.status}</span><span>处理人：{record.owner ?? '未分配'}</span><span>最近更新时间：{record.updatedAt ? new Date(record.updatedAt).toLocaleString('zh-CN', { hour12: false }) : '暂无'}</span></div>
            </div>
          )) : <div className="lesson-card"><small>当前没有超时项</small><strong>催办节奏正常</strong><p>继续关注最新的未启动课和推进缓慢课即可。</p></div>}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>教师布置清单</h2><span>完成筛课后直接生成本次课堂布置</span></div>
        <div className="dashboard-meta-list"><span>当前已选课次：{assignmentLessons.length} 节</span><span>建议范围：2~6 节</span><span>最近一次生成：{lastAssignmentAt ?? '尚未生成'}</span></div>
        <div className="lesson-list dashboard-lesson-list">
          {assignmentLessons.length > 0 ? assignmentLessons.map((lesson) => {
            const progress = progressByLessonKey.get(buildLessonKey(lesson));
            return <div key={`${buildLessonKey(lesson)}-assignment`} className="lesson-card"><small>{lesson.subject} · {lesson.grade}{lesson.term}</small><strong>{lesson.lessonTitle}</strong><p>{lesson.prototypeLabel ?? lesson.playTemplate ?? '任务承接'} · {lesson.sessionMinutes} 分钟</p><div className="dashboard-meta-list"><span>学生状态：{progress?.status === 'completed' ? '已完成' : progress?.status === 'in_progress' ? '进行中' : '未开始'}</span><span>已完成关卡：{progress?.completedStages ?? 0}/3</span>{progress?.gameRank ? <span>游戏评级：{progress.gameRank}</span> : null}{typeof progress?.gameScore === 'number' ? <span>星能：{progress.gameScore}</span> : null}{progress?.gameMistakeTraps?.length ? <span>待巩固：{progress.gameMistakeTraps[0]}</span> : null}{progress?.gameRepairedTraps?.length ? <span>已修复：{progress.gameRepairedTraps[0]}</span> : null}<span>最近进度：{progress?.updatedAt ? new Date(progress.updatedAt).toLocaleString('zh-CN', { hour12: false }) : '暂无'}</span></div></div>;
          }) : <div className="lesson-card"><strong>还没加入课次</strong><p>先从上方筛课结果里选择课次，再生成布置清单。</p></div>}
        </div>
        <div className="action-row top-gap"><button type="button" className="primary-btn" onClick={publishAssignment} disabled={assignmentLessons.length === 0}>生成并确认本次布置</button></div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>推荐布置课包</h2><span>演示时可直接用这几组课包说明老师怎么布置</span></div>
        <div className="lesson-list dashboard-lesson-list teacher-guidance-grid">
          {stats.assignmentPresets.map((preset) => <div key={preset.title} className="lesson-card"><small>{preset.target} · {preset.window}</small><strong>{preset.title}</strong><p>{preset.status} · {preset.mode}</p><div className="dashboard-meta-list"><span>课次数：{preset.lessonCount}</span>{preset.lessonTitles.map((lessonTitle) => <span key={`${preset.title}-${lessonTitle}`}>包含：{lessonTitle}</span>)}</div></div>)}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>学生预警与待跟进队列</h2><span>老师演示时可以顺手说明“布置后如何追踪”</span></div>
        <div className="lesson-list dashboard-lesson-list">{followUpStudents.map((student) => <div key={`${student.className}-${student.name}-risk`} className="lesson-card"><small>{student.className} · 风险{student.riskLevel}</small><strong>{student.name}</strong><p>{student.status} · {student.progress} · {student.stage}</p><div className="dashboard-meta-list"><span>建议：{student.note}</span><span>催办状态：{student.reminderStatus}</span>{student.promptActions.map((action) => <span key={`${student.name}-${action}`}>催办动作：{action}</span>)}</div></div>)}</div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>跟进记录时间线</h2><span>用于说明教师端已经具备最小追踪闭环</span></div>
        <div className="task-stage-list">{followUpStudents.map((student) => <div key={`${student.className}-${student.name}-timeline`} className="prototype-stage-card"><strong>{student.className} · {student.name}</strong><div className="dashboard-meta-list top-gap">{student.followUpTimeline.map((entry) => <span key={`${student.name}-${entry}`}>{entry}</span>)}{student.reminderHistory.map((entry) => <span key={`${student.name}-history-${entry}`}>已提醒：{entry}</span>)}{student.promptActions.map((action) => <span key={`${student.name}-prompt-${action}`}>待执行：{action}</span>)}</div></div>)}</div>
      </section>
    </main>
  );
}
