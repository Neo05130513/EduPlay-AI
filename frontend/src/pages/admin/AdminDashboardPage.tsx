import { useEffect, useMemo, useState } from 'react';
import type { AdminCoverageType, AdminDashboardStats } from '../../types/app';
import type { IssueHandlingRecord, IssueHandlingStatus } from '../../types/dashboardActions';
import { dashboardActionStore } from '../../services/dashboardActionStore';

interface AdminDashboardPageProps { stats: AdminDashboardStats }
type BindingFilter = 'all' | AdminCoverageType;
type DeliveryFilter = 'all' | 'full_experience' | 'showcase';
type SubjectFilter = '全部' | string;
type HandlingFilter = 'all' | IssueHandlingStatus | 'overdue';
type OwnerFilter = 'all' | string;

const coverageLabelMap: Record<AdminCoverageType, string> = { real: '真实玩法', template: '模板玩法', placeholder: '占位玩法' };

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

export function AdminDashboardPage({ stats }: AdminDashboardPageProps) {
  const [bindingFilter, setBindingFilter] = useState<BindingFilter>('all');
  const [deliveryFilter, setDeliveryFilter] = useState<DeliveryFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('全部');
  const [selectedConfigAction, setSelectedConfigAction] = useState<string | null>(null);
  const [lastConfigActionAt, setLastConfigActionAt] = useState<string | null>(null);
  const [issueHandlingRecords, setIssueHandlingRecords] = useState<IssueHandlingRecord[]>([]);
  const [handlingFilter, setHandlingFilter] = useState<HandlingFilter>('all');
  const [ownerFilter, setOwnerFilter] = useState<OwnerFilter>('all');
  const [hasHydrated, setHasHydrated] = useState(false);

  const visibleBindings = useMemo(() => stats.bindingSamples.filter((lesson) => {
    const bindingMatch = bindingFilter === 'all' || lesson.coverageType === bindingFilter;
    const deliveryMatch = deliveryFilter === 'all'
      || (deliveryFilter === 'full_experience' && lesson.deliveryStatus === 'full_experience')
      || (deliveryFilter === 'showcase' && lesson.deliveryStatus === 'showcase');
    const subjectMatch = subjectFilter === '全部' || lesson.subject === subjectFilter;
    return bindingMatch && deliveryMatch && subjectMatch;
  }), [bindingFilter, deliveryFilter, subjectFilter, stats.bindingSamples]);

  const fullExperienceCount = stats.deliveryMix.find((item) => item.key === 'full_experience')?.count ?? 0;
  const showcaseCount = stats.deliveryMix.find((item) => item.key === 'showcase')?.count ?? 0;
  const realCount = stats.gameplayMix.find((item) => item.key === 'real')?.count ?? 0;
  const templateCount = stats.gameplayMix.find((item) => item.key === 'template')?.count ?? 0;
  const recentHandlingTimeline = [...issueHandlingRecords]
    .filter((record) => record.itemKey.startsWith('admin-'))
    .sort((a, b) => new Date(b.updatedAt ?? 0).getTime() - new Date(a.updatedAt ?? 0).getTime())
    .slice(0, 6);
  const overdueHandlingItems = issueHandlingRecords.filter((record) => {
    if (!record.itemKey.startsWith('admin-')) return false;
    return isIssueOverdue(record);
  });
  const adminIssueCards = [
    ...stats.usageRisks.stalledLessons.map((item) => ({
      key: `admin-stalled-${item.subject}-${item.lessonTitle}`,
      typeLabel: `${item.subject} · 已布置未启动`,
      title: item.lessonTitle,
      reason: item.reason,
    })),
    ...stats.usageRisks.lowConversionSubjects.map((item) => ({
      key: `admin-conversion-${item.subject}`,
      typeLabel: `${item.subject} · 低转化学科`,
      title: `真实试用率 ${item.conversionRate}`,
      reason: item.reason,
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
  const filteredAdminIssueCards = adminIssueCards.filter((item) => {
    const handling = issueHandlingRecords.find((record) => record.itemKey === item.key);
    const ownerMatch = ownerFilter === 'all' || (handling?.owner ?? '未分配') === ownerFilter;
    if (!ownerMatch) return false;
    if (handlingFilter === 'all') return true;
    if (handlingFilter === 'overdue') {
      return overdueHandlingItems.some((record) => record.itemKey === item.key);
    }
    return (handling?.status ?? 'pending') === handlingFilter;
  });
  const ownerSummary = [...new Set(adminIssueCards.map((item) => item.handling?.owner ?? '未分配'))].map((owner) => ({
    owner,
    total: adminIssueCards.filter((item) => (item.handling?.owner ?? '未分配') === owner).length,
    overdue: adminIssueCards.filter((item) => (item.handling?.owner ?? '未分配') === owner && overdueHandlingItems.some((record) => record.itemKey === item.key)).length,
    reopened: adminIssueCards.filter((item) => (item.handling?.owner ?? '未分配') === owner && item.handling?.status === 'reopened').length,
  }));
  const ownerEfficiencySummary = ownerSummary.map((item) => {
    const ownerRecords = adminIssueCards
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
    pending: adminIssueCards.filter((item) => (item.handling?.status ?? 'pending') === 'pending').length,
    inProgress: adminIssueCards.filter((item) => item.handling?.status === 'in_progress').length,
    resolved: adminIssueCards.filter((item) => item.handling?.status === 'resolved').length,
    overdue: adminIssueCards.filter((item) => overdueHandlingItems.some((record) => record.itemKey === item.key)).length,
    reopened: adminIssueCards.filter((item) => item.handling?.status === 'reopened').length,
    recurring: adminIssueCards.filter((item) => item.isRecurring).length,
  };
  const weeklyAdminRecords = issueHandlingRecords.filter((record) => {
    if (!record.itemKey.startsWith('admin-') || !record.updatedAt) return false;
    return Date.now() - new Date(record.updatedAt).getTime() <= 7 * 24 * 60 * 60 * 1000;
  });
  const weeklyAdminReview = {
    newIssues: adminIssueCards.filter((item) => !item.handling).length,
    resolved: weeklyAdminRecords.filter((record) => record.status === 'resolved').length,
    reopened: weeklyAdminRecords.filter((record) => record.status === 'reopened').length,
    topRiskOwner:
      ownerSummary.slice().sort((a, b) => (b.overdue + b.reopened) - (a.overdue + a.reopened))[0]?.owner ?? '暂无',
    mostStableOwner:
      ownerEfficiencySummary.slice().sort((a, b) => (b.overdue === a.overdue ? parseInt(b.resolutionRate, 10) - parseInt(a.resolutionRate, 10) : a.overdue - b.overdue))[0]?.owner ?? '暂无',
  };

  const applyConfigAction = (action: string) => {
    setSelectedConfigAction(action);
    const now = new Date();
    setLastConfigActionAt(`${now.toLocaleDateString('zh-CN')} ${now.toLocaleTimeString('zh-CN', { hour12: false })}`);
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
            ? '已完成本轮处理'
            : status === 'reopened'
              ? '问题复发，已重新打开'
              : status === 'in_progress'
                ? '处理中'
                : '待处理',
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
        note: existing?.note ?? '已分配负责人',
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

  useEffect(() => {
    let active = true;
    void Promise.all([
      dashboardActionStore.loadAdminConfigAction(),
      dashboardActionStore.loadIssueHandling(),
    ]).then(([snapshot, handlingSnapshot]) => {
      if (!active) return;
      setSelectedConfigAction(snapshot.action);
      setLastConfigActionAt(snapshot.lastAppliedAt);
      setIssueHandlingRecords(handlingSnapshot.records);
      setHasHydrated(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    void dashboardActionStore.saveAdminConfigAction({ action: selectedConfigAction, lastAppliedAt: lastConfigActionAt });
  }, [hasHydrated, lastConfigActionAt, selectedConfigAction]);

  return (
    <main className="student-shell dashboard-shell admin-dashboard-shell">
      <section className="hero-panel admin-hero">
        <div className="admin-hero-top">
          <div>
            <span className="eyebrow">ADMIN / WEEKLY DELIVERY PANEL</span>
            <h1>本周交付解释面板</h1>
            <p>管理端现在可以直接面向全量课池解释成熟度结构、学科覆盖率与迁移优先级，不再只围绕演示样本做说明。</p>
          </div>
          <div className="admin-flow-chip-group">
            <span className="admin-flow-chip active">看覆盖</span>
            <span className="admin-flow-chip active">看结构</span>
            <span className="admin-flow-chip active">看成熟度</span>
            <span className="admin-flow-chip active">看下一步</span>
          </div>
        </div>
        <div className="dashboard-meta-list top-gap">{stats.talkingPoints.map((point) => <span key={point}>说明：{point}</span>)}</div>
        <div className="dashboard-grid-4 admin-hero-stats">
          <div className="warehouse-stat admin-kpi-card admin-accent-violet"><strong>{stats.lessonPool.length}</strong><span>全量纳入课次</span></div>
          <div className="warehouse-stat admin-kpi-card admin-accent-cyan"><strong>{fullExperienceCount}</strong><span>完整体验池</span></div>
          <div className="warehouse-stat admin-kpi-card admin-accent-gold"><strong>{showcaseCount}</strong><span>展示覆盖池</span></div>
          <div className="warehouse-stat admin-kpi-card admin-accent-coral"><strong>{stats.bindingSummary.nextMigrationLesson}</strong><span>当前建议优先迁移</span></div>
        </div>
      </section>

      <section className="panel-card dashboard-grid-4">
        <div className="warehouse-stat admin-kpi-card admin-accent-violet"><strong>{stats.usageSnapshot.assignedLessons}</strong><span>已被教师实际布置</span></div>
        <div className="warehouse-stat admin-kpi-card admin-accent-cyan"><strong>{stats.usageSnapshot.activeLessons}</strong><span>已有学生开始</span></div>
        <div className="warehouse-stat admin-kpi-card admin-accent-gold"><strong>{stats.usageSnapshot.completedLessons}</strong><span>已有学生完成</span></div>
        <div className="warehouse-stat admin-kpi-card admin-accent-coral"><strong>{stats.usageSnapshot.unusedLessons}</strong><span>已布置但未启动</span></div>
      </section>

      <section className="panel-card admin-guide-panel">
        <div className="panel-head"><h2>管理端一页式讲解顺序</h2><span>先讲全量覆盖，再讲成熟度，再讲迁移优先级</span></div>
        <div className="admin-guide-grid">
          <div className="prototype-stage-card admin-guide-card"><strong>1 先讲全量覆盖</strong><p>说明当前已有多少课次纳入全量池，哪些学科已能筛选、浏览和解释。</p></div>
          <div className="prototype-stage-card admin-guide-card"><strong>2 再讲成熟度结构</strong><p>区分完整体验池、展示覆盖池和待增强池，让学校明白哪些课今天就能用，哪些课还在继续补强。</p></div>
          <div className="prototype-stage-card admin-guide-card"><strong>3 再讲真实使用</strong><p>把已布置、已启动、已完成的课次拉出来，说明这不是静态可展示范围，而是已经开始被真实试用。</p></div>
          <div className="prototype-stage-card admin-guide-card"><strong>4 最后讲迁移顺序</strong><p>结合优先级看板，解释为什么先补哪一批课，后续如何并行推进。</p></div>
        </div>
        <div className="admin-guide-ribbon">{stats.maturityLanes.map((lane) => <span key={lane.key} className="admin-mini-pill">{lane.label}：{lane.count} 节</span>)}<span className="admin-mini-pill">真实玩法：{realCount} 节</span><span className="admin-mini-pill">模板玩法：{templateCount} 节</span></div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>真实试用漏斗</h2><span>从教师布置到学生完成，直接展示当前试用转化链</span></div>
        <div className="dashboard-grid-3">
          {stats.usageFunnel.map((item) => (
            <div key={item.label} className="warehouse-stat admin-delivery-card">
              <small>{item.label}</small>
              <strong>{item.count} 节</strong>
              <p>{item.share} · 当前真实使用转化节点</p>
            </div>
          ))}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>真实试用回流</h2><span>说明全量池里哪些课已经真正进入教师布置与学生执行</span></div>
        <div className="lesson-list dashboard-lesson-list admin-subject-grid">
          {stats.usageBySubject.map((subject) => (
            <div key={`${subject.subject}-usage`} className="lesson-card admin-subject-card">
              <small>{subject.subject}</small>
              <strong>{subject.assignedLessons} 节已布置</strong>
              <div className="dashboard-meta-list top-gap">
                <span>学生已开始：{subject.activeLessons} 节</span>
                <span>学生已完成：{subject.completedLessons} 节</span>
                <span>真实试用率：{subject.assignedLessons > 0 ? `${Math.round((subject.activeLessons / subject.assignedLessons) * 100)}%` : '0%'}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>本周复盘看板</h2><span>把本周问题变化、处理结果和负责人表现浓缩成一页复盘</span></div>
        <div className="dashboard-grid-4">
          <div className="warehouse-stat admin-kpi-card admin-accent-violet"><strong>{weeklyAdminReview.newIssues}</strong><span>本周新增问题</span></div>
          <div className="warehouse-stat admin-kpi-card admin-accent-cyan"><strong>{weeklyAdminReview.resolved}</strong><span>本周已解决</span></div>
          <div className="warehouse-stat admin-kpi-card admin-accent-gold"><strong>{weeklyAdminReview.reopened}</strong><span>本周重新打开</span></div>
          <div className="warehouse-stat admin-kpi-card admin-accent-coral"><strong>{weeklyAdminReview.topRiskOwner}</strong><span>当前最高风险负责人</span></div>
        </div>
        <div className="dashboard-meta-list top-gap"><span>本周最稳定负责人：{weeklyAdminReview.mostStableOwner}</span><span>建议：先处理超时与重开叠加的负责人名下问题。</span></div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>重点问题清单</h2><span>优先盯住已布置未启动课和低转化学科，给管理端明确下一步动作</span></div>
        <div className="dashboard-meta-list"><span>待处理：{handlingSummary.pending}</span><span>处理中：{handlingSummary.inProgress}</span><span>已解决：{handlingSummary.resolved}</span><span>重新打开：{handlingSummary.reopened}</span><span>复发问题：{handlingSummary.recurring}</span><span>超时项：{handlingSummary.overdue}</span></div>
        <div className="subject-row dashboard-filter-row compact-row top-gap">
          {[
            { key: 'all', label: '全部问题' },
            { key: 'pending', label: `待处理 · ${handlingSummary.pending}` },
            { key: 'in_progress', label: `处理中 · ${handlingSummary.inProgress}` },
            { key: 'resolved', label: `已解决 · ${handlingSummary.resolved}` },
            { key: 'overdue', label: `超时项 · ${handlingSummary.overdue}` },
          ].map((item) => <button key={item.key} type="button" className={`subject-pill ${handlingFilter === item.key ? 'active' : ''}`} onClick={() => setHandlingFilter(item.key as HandlingFilter)}>{item.label}</button>)}
        </div>
        <div className="subject-row dashboard-filter-row compact-row top-gap">
          {['all', ...ownerSummary.map((item) => item.owner)].map((owner) => <button key={owner} type="button" className={`subject-pill ${ownerFilter === owner ? 'active' : ''}`} onClick={() => setOwnerFilter(owner as OwnerFilter)}>{owner === 'all' ? '全部负责人' : owner}</button>)}
        </div>
        <div className="lesson-list dashboard-lesson-list admin-subject-grid">
          {filteredAdminIssueCards.map((item) => (
            <div key={item.key} className="lesson-card admin-subject-card">
              <small>{item.typeLabel}</small>
              <strong>{item.title}</strong>
              <div className="dashboard-meta-list top-gap"><span>{item.reason}</span><span>处理状态：{item.handling?.status ?? 'pending'}</span><span>负责人：{item.handling?.owner ?? '未分配'}</span>{item.isRecurring ? <span>复发次数：{item.handling?.reopenCount ?? 0}</span> : null}{item.isReopened ? <span>当前已重新打开</span> : null}</div>
              <div className="action-row top-gap"><button type="button" className="secondary-btn" onClick={() => assignIssueOwner(item.key, '管理端值班')}>指派值班</button><button type="button" className="secondary-btn" onClick={() => assignIssueOwner(item.key, '教研负责人')}>指派教研</button><button type="button" className="secondary-btn" onClick={() => updateIssueHandling(item.key, 'in_progress', item.handling?.owner ?? '管理端')}>标记处理中</button><button type="button" className="secondary-btn" onClick={() => updateIssueHandling(item.key, 'reopened', item.handling?.owner ?? '管理端')}>重新打开</button><button type="button" className="primary-btn" onClick={() => updateIssueHandling(item.key, 'resolved', item.handling?.owner ?? '管理端')}>标记已解决</button></div>
            </div>
          ))}
          {filteredAdminIssueCards.length === 0 ? (
            <div className="lesson-card admin-subject-card">
              <small>当前筛选下没有问题</small>
              <strong>问题池为空</strong>
              <div className="dashboard-meta-list top-gap"><span>可以切换状态筛选查看其他问题，或继续观察新风险。</span></div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>负责人负载概览</h2><span>直接看到谁手上问题最多、谁有超时项和复发项</span></div>
        <div className="lesson-list dashboard-lesson-list admin-subject-grid">
          {ownerSummary.map((item) => (
            <div key={`${item.owner}-owner-summary`} className="lesson-card admin-subject-card">
              <small>{item.owner}</small>
              <strong>{item.total} 个问题</strong>
              <div className="dashboard-meta-list top-gap"><span>超时项：{item.overdue}</span><span>重开项：{item.reopened}</span></div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>负责人效率看板</h2><span>轻量评估每位负责人的解决效率、超时控制和复发控制</span></div>
        <div className="lesson-list dashboard-lesson-list admin-subject-grid">
          {ownerEfficiencySummary.map((item) => (
            <div key={`${item.owner}-efficiency`} className="lesson-card admin-subject-card">
              <small>{item.owner}</small>
              <strong>解决率 {item.resolutionRate}</strong>
              <div className="dashboard-meta-list top-gap"><span>平均处理时长：{item.averageHoursLabel}</span><span>超时项：{item.overdue}</span><span>重开项：{item.reopened}</span></div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>问题处理时间线</h2><span>最近处理过的问题会沉淀在这里，便于说明动作是否真的发生</span></div>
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
          )) : <div className="prototype-stage-card"><strong>还没有处理记录</strong><p>先对上方问题标记处理中或已解决，这里会自动沉淀时间线。</p></div>}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>超时未处理提示</h2><span>超过 24 小时仍未解决的问题，需要优先在管理端跟进</span></div>
        <div className="lesson-list dashboard-lesson-list admin-subject-grid">
          {overdueHandlingItems.length > 0 ? overdueHandlingItems.map((record) => (
            <div key={`${record.itemKey}-overdue`} className="lesson-card admin-subject-card">
              <small>超时未处理</small>
              <strong>{record.itemKey}</strong>
              <div className="dashboard-meta-list top-gap"><span>当前状态：{record.status}</span><span>处理人：{record.owner ?? '未分配'}</span><span>最近更新时间：{record.updatedAt ? new Date(record.updatedAt).toLocaleString('zh-CN', { hour12: false }) : '暂无'}</span></div>
            </div>
          )) : <div className="lesson-card admin-subject-card"><small>当前没有超时项</small><strong>处理节奏正常</strong><div className="dashboard-meta-list top-gap"><span>继续关注新出现的问题即可。</span></div></div>}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>管理端配置动作</h2><span>把演示讲解口径变成可执行动作</span></div>
        <div className="action-row">{stats.configActions.map((action) => <button key={action} type="button" className={selectedConfigAction === action ? 'secondary-btn' : 'primary-btn'} onClick={() => applyConfigAction(action)}>{selectedConfigAction === action ? `已执行：${action}` : action}</button>)}</div>
        <div className="dashboard-meta-list top-gap"><span>最近执行动作：{selectedConfigAction ?? '尚未执行'}</span><span>执行时间：{lastConfigActionAt ?? '尚未记录'}</span><span>建议后续：执行后同步教师端筛课口径与学生端交付状态。</span></div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>成熟度与玩法结构</h2><span>把全量课池拆成可直接向学校解释的三个层次</span></div>
        <div className="dashboard-grid-3">{stats.maturityLanes.map((item) => <div key={item.key} className="warehouse-stat admin-mix-card"><small>{item.label}</small><strong>{item.count} 节</strong><p>{item.description}</p></div>)}</div>
        <div className="dashboard-grid-3 top-gap">{stats.gameplayMix.map((item) => <div key={item.key} className={`warehouse-stat admin-mix-card coverage-${item.key}`}><small>{item.label}</small><strong>{item.count} 节</strong><p>{item.share} · {item.description}</p></div>)}</div>
        <div className="dashboard-grid-2 top-gap">{stats.deliveryMix.map((item) => <div key={item.key} className="warehouse-stat admin-delivery-card"><small>{item.label}</small><strong>{item.count} 节</strong><p>{item.share} · {item.description}</p></div>)}</div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>学科覆盖率样本</h2><span>让内部人员一眼看出当前覆盖主要集中在哪些学科、完整体验池落在哪里</span></div>
        <div className="lesson-list dashboard-lesson-list admin-subject-grid">{stats.subjectCoverage.map((subject) => <div key={subject.subject} className="lesson-card admin-subject-card"><small>{subject.subject}</small><strong>{subject.totalLessons} 节纳入全量池</strong><div className="dashboard-meta-list top-gap"><span>真实玩法：{subject.realLessons} 节</span><span>模板玩法：{subject.templateLessons} 节</span><span>占位玩法：{subject.placeholderLessons} 节</span><span>完整体验：{subject.fullExperienceLessons} 节</span></div></div>)}</div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>待迁移优先级</h2><span>不是平均推进，而是先补会影响试用可信度的课</span></div>
        <div className="task-stage-list admin-priority-grid">{stats.migrationLanes.map((lane) => <div key={lane.level} className="prototype-stage-card admin-lane-card"><strong>{lane.level} · {lane.title}</strong><p>{lane.description}</p><div className="admin-lane-badge-row"><span className="admin-mini-pill">本档课次：{lane.lessons.length} 节</span><span className="admin-mini-pill">优先级：{lane.level}</span></div><div className="dashboard-meta-list top-gap">{lane.lessons.length > 0 ? lane.lessons.map((lesson) => <span key={`${lane.level}-${lesson.lessonTitle}`}>{lesson.lessonTitle} · {coverageLabelMap[lesson.coverageType]} · {lesson.migrationAction}</span>) : <span>当前这一档暂无课次。</span>}</div></div>)}</div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>课次绑定样本</h2><span>按学科 / 成熟度 / 承接方式筛选，直接解释全量池里的代表课</span></div>
        <div className="subject-row dashboard-filter-row"><button type="button" className={`subject-pill ${subjectFilter === '全部' ? 'active' : ''}`} onClick={() => setSubjectFilter('全部')}>全部学科 · {stats.bindingSamples.length}</button>{stats.subjectCoverage.map((subject) => <button key={subject.subject} type="button" className={`subject-pill ${subjectFilter === subject.subject ? 'active' : ''}`} onClick={() => setSubjectFilter(subject.subject)}>{subject.subject} · {subject.totalLessons}</button>)}</div>
        <div className="subject-row dashboard-filter-row compact-row"><button type="button" className={`subject-pill ${deliveryFilter === 'all' ? 'active' : ''}`} onClick={() => setDeliveryFilter('all')}>全部成熟度</button><button type="button" className={`subject-pill ${deliveryFilter === 'full_experience' ? 'active' : ''}`} onClick={() => setDeliveryFilter('full_experience')}>完整体验 · {fullExperienceCount}</button><button type="button" className={`subject-pill ${deliveryFilter === 'showcase' ? 'active' : ''}`} onClick={() => setDeliveryFilter('showcase')}>展示覆盖 · {showcaseCount}</button></div>
        <div className="subject-row dashboard-filter-row compact-row"><button type="button" className={`subject-pill ${bindingFilter === 'all' ? 'active' : ''}`} onClick={() => setBindingFilter('all')}>全部承接 · {stats.bindingSamples.length}</button>{stats.gameplayMix.map((item) => <button key={item.key} type="button" className={`subject-pill ${bindingFilter === item.key ? 'active' : ''}`} onClick={() => setBindingFilter(item.key)}>{item.label} · {item.count}</button>)}</div>
        <div className="panel-head compact"><span>当前命中 {visibleBindings.length} 节课，可直接用于管理端讲解</span></div>
        <div className="lesson-list dashboard-lesson-list admin-binding-grid">{visibleBindings.map((lesson) => <div key={`${lesson.taskId ?? lesson.lessonTitle}-${lesson.lessonTitle}`} className="lesson-card admin-binding-card"><small>{lesson.subject} · {lesson.grade}{lesson.term} · {lesson.moduleTitle}</small><strong>{lesson.lessonTitle}</strong><p>{lesson.bindingLabel}</p><div className="dashboard-meta-list"><span>任务 ID：{lesson.taskId ?? '未记录'}</span><span>交付状态：{lesson.deliveryStatus === 'full_experience' ? '可完整体验' : '可展示覆盖'}</span><span>迁移优先级：{lesson.migrationPriority}</span><span>为什么排这里：{lesson.migrationReason}</span><span>下一步动作：{lesson.migrationAction}</span><span>演示职责：{lesson.demoRole}</span></div></div>)}</div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>迁移推进看板</h2><span>把“谁在做什么、下一棒交给谁”直接放到演示页上</span></div>
        <div className="lesson-list dashboard-lesson-list admin-handoff-grid">{stats.priorityQueue.map((item) => <div key={`${item.owner}-${item.lessonTitle}-action`} className="lesson-card admin-handoff-card"><small>{item.owner} · {item.phase}</small><strong>{item.lessonTitle}</strong><p>{item.action}</p><div className="dashboard-meta-list"><span>当前状态：{item.status}</span><span>下一步：{item.nextAction}</span><span>交接提示：{item.handoffHint}</span></div></div>)}</div>
      </section>

      <section className="panel-card">
        <div className="panel-head"><h2>管理端讲解提示</h2><span>演示时可以直接照着讲全量池、成熟度结构与迁移优先级</span></div>
        <div className="task-stage-list admin-script-grid">{stats.operationHints.map((hint) => <div key={hint} className="prototype-stage-card admin-script-card"><strong>本周说明口径</strong><p>{hint}</p></div>)}</div>
      </section>
    </main>
  );
}
