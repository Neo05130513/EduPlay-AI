import { useEffect, useState } from 'react';
import { AdminDashboardPage } from './AdminDashboardPage';
import { loadLessonsFromDataSource } from '../../data/lessonDataSource';
import { buildDashboardData } from '../../data/dashboardOverviewFactory';
import type { AdminDashboardStats } from '../../types/app';
import { dashboardActionStore } from '../../services/dashboardActionStore';

export function AdminModePage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    void Promise.all([
      loadLessonsFromDataSource(),
      dashboardActionStore.loadTeacherAssignment(),
      dashboardActionStore.loadStudentProgress(),
    ]).then(([lessons, assignmentSnapshot, progressSnapshot]) => {
      if (cancelled) return;

      const lessonKeyFor = (lesson: (typeof lessons)[number]) =>
        lesson.taskId ?? `${lesson.subject}::${lesson.grade}::${lesson.term}::${lesson.lessonTitle}`;

      const progressByKey = new Map(progressSnapshot.records.map((record) => [record.lessonKey, record]));
      const assignedLessonSet = new Set(assignmentSnapshot.lessonKeys);
      const assignedLessons = lessons.filter((lesson) => assignedLessonSet.has(lessonKeyFor(lesson)));
      const activeLessons = assignedLessons.filter((lesson) => {
        const progress = progressByKey.get(lessonKeyFor(lesson));
        return progress?.status === 'in_progress' || progress?.status === 'completed';
      });
      const completedLessons = assignedLessons.filter((lesson) => progressByKey.get(lessonKeyFor(lesson))?.status === 'completed');

      const base = buildDashboardData(lessons).adminOverview;
      setStats({
        ...base,
        usageSnapshot: {
          assignedLessons: assignedLessons.length,
          activeLessons: activeLessons.length,
          completedLessons: completedLessons.length,
          unusedLessons: Math.max(assignedLessons.length - activeLessons.length, 0),
        },
        usageBySubject: base.subjectCoverage.map((subject) => {
          const subjectAssigned = assignedLessons.filter((lesson) => lesson.subject === subject.subject);
          const subjectActive = activeLessons.filter((lesson) => lesson.subject === subject.subject);
          const subjectCompleted = completedLessons.filter((lesson) => lesson.subject === subject.subject);
          return {
            subject: subject.subject,
            assignedLessons: subjectAssigned.length,
            activeLessons: subjectActive.length,
            completedLessons: subjectCompleted.length,
          };
        }),
        usageFunnel: [
          { label: '教师已布置', count: assignedLessons.length, share: lessons.length > 0 ? `${Math.round((assignedLessons.length / lessons.length) * 100)}%` : '0%' },
          { label: '学生已启动', count: activeLessons.length, share: assignedLessons.length > 0 ? `${Math.round((activeLessons.length / assignedLessons.length) * 100)}%` : '0%' },
          { label: '学生已完成', count: completedLessons.length, share: activeLessons.length > 0 ? `${Math.round((completedLessons.length / activeLessons.length) * 100)}%` : '0%' },
        ],
        usageRisks: {
          stalledLessons: assignedLessons
            .filter((lesson) => {
              const progress = progressByKey.get(lessonKeyFor(lesson));
              return !progress || progress.status === 'not_started';
            })
            .slice(0, 6)
            .map((lesson) => ({
              lessonTitle: lesson.lessonTitle,
              subject: lesson.subject,
              reason: '已进入教师布置，但学生端尚未启动，需要优先排查课堂触达或入口引导。',
            })),
          lowConversionSubjects: base.subjectCoverage
            .map((subject) => {
              const subjectAssigned = assignedLessons.filter((lesson) => lesson.subject === subject.subject).length;
              const subjectActive = activeLessons.filter((lesson) => lesson.subject === subject.subject).length;
              return {
                subject: subject.subject,
                conversionRate: subjectAssigned > 0 ? `${Math.round((subjectActive / subjectAssigned) * 100)}%` : '0%',
                reason: subjectAssigned > 0 && subjectActive / subjectAssigned < 0.5
                  ? '已布置后启动率偏低，建议检查教师布置策略与学生端任务感知。'
                  : '当前转化正常，可继续观察。',
              };
            })
            .filter((item) => item.reason.includes('偏低')),
        },
      });
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!stats) {
    return <section className="panel-card"><p>管理端数据加载中…</p></section>;
  }

  return <AdminDashboardPage stats={stats} />;
}
