import type { ParentDashboardStats } from '../../types/app';

interface ParentDashboardPageProps {
  stats: ParentDashboardStats;
}

export function ParentDashboardPage({ stats }: ParentDashboardPageProps) {
  return (
    <main className="student-shell dashboard-shell">
      <section className="hero-panel parent-hero">
        <span className="eyebrow">PARENT DASHBOARD</span>
        <h1>今日陪学建议</h1>
        <p>围绕孩子今天的学习内容，快速查看推荐课次、学科分布和家庭陪练方向。</p>
      </section>

      <section className="panel-card dashboard-grid-3">
        {stats.subjectHighlights.map((item) => (
          <div key={item.subject} className="warehouse-stat">
            <strong>{item.totalLessons}</strong>
            <span>{item.subject}课次 · 已接玩法 {item.readyLessons}</span>
          </div>
        ))}
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>推荐陪学课次</h2>
          <span>{stats.recommendedLessons.length} 条样本</span>
        </div>
        <div className="lesson-list dashboard-lesson-list">
          {stats.recommendedLessons.map((lesson) => (
            <div key={`${lesson.taskId ?? lesson.lessonTitle}-${lesson.lessonTitle}`} className="lesson-card">
              <small>{lesson.subject} · {lesson.grade}{lesson.term}</small>
              <strong>{lesson.lessonTitle}</strong>
              <p>{lesson.gameplayStatus === 'prototype_ready' ? '可直接体验核心玩法' : '当前先走占位任务容器'}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
