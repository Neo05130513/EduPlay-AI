import { useEffect, useState } from 'react';
import { ParentDashboardPage } from './ParentDashboardPage';
import { loadLessonsFromDataSource } from '../../data/lessonDataSource';
import { buildDashboardData } from '../../data/dashboardOverviewFactory';
import type { ParentDashboardStats } from '../../types/app';

export function ParentModePage() {
  const [stats, setStats] = useState<ParentDashboardStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    void loadLessonsFromDataSource().then((lessons) => {
      if (cancelled) return;
      setStats(buildDashboardData(lessons).parentOverview);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!stats) {
    return <section className="panel-card"><p>家长端数据加载中…</p></section>;
  }

  return <ParentDashboardPage stats={stats} />;
}
