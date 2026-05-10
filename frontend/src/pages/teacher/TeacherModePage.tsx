import { useEffect, useState } from 'react';
import { TeacherDashboardPage } from './TeacherDashboardPage';
import { loadLessonsFromDataSource } from '../../data/lessonDataSource';
import { buildDashboardData } from '../../data/dashboardOverviewFactory';
import type { TeacherDashboardStats } from '../../types/app';

export function TeacherModePage() {
  const [stats, setStats] = useState<TeacherDashboardStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    void loadLessonsFromDataSource().then((lessons) => {
      if (cancelled) return;
      setStats(buildDashboardData(lessons).teacherOverview);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!stats) {
    return <section className="panel-card"><p>教师端数据加载中…</p></section>;
  }

  return <TeacherDashboardPage stats={stats} />;
}
