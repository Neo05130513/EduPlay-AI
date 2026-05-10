import { useEffect, useState } from 'react';
import { TestLabPage } from './TestLabPage';
import { loadLessonsFromDataSource } from '../../data/lessonDataSource';
import { buildDashboardData } from '../../data/dashboardOverviewFactory';
import type { AdminDashboardStats, ParentDashboardStats, TeacherDashboardStats } from '../../types/app';
import type { LessonSummary } from '../../types/student';

export function TestModePage() {
  const [payload, setPayload] = useState<{
    lessons: LessonSummary[];
    teacherStats: TeacherDashboardStats;
    parentStats: ParentDashboardStats;
    adminStats: AdminDashboardStats;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    void loadLessonsFromDataSource().then((lessons) => {
      if (cancelled) return;
      const dashboardData = buildDashboardData(lessons);
      setPayload({
        lessons,
        teacherStats: dashboardData.teacherOverview,
        parentStats: dashboardData.parentOverview,
        adminStats: dashboardData.adminOverview,
      });
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!payload) {
    return <section className="panel-card"><p>测试页数据加载中…</p></section>;
  }

  return (
    <TestLabPage
      lessons={payload.lessons}
      teacherStats={payload.teacherStats}
      parentStats={payload.parentStats}
      adminStats={payload.adminStats}
    />
  );
}
