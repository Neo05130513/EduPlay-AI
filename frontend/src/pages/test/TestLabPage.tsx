import type { LessonSummary } from '../../types/student';
import type { AdminDashboardStats, ParentDashboardStats, TeacherDashboardStats } from '../../types/app';

interface TestLabPageProps {
  lessons: LessonSummary[];
  teacherStats: TeacherDashboardStats;
  parentStats: ParentDashboardStats;
  adminStats: AdminDashboardStats;
}

const subjectEmojiMap: Record<string, string> = {
  语文: '📚',
  数学: '🧮',
  英语: '🔤',
  道德与法治: '⚖️',
  音乐: '🎵',
  美术: '🎨',
};

export function TestLabPage({ lessons, teacherStats, parentStats, adminStats }: TestLabPageProps) {
  const prototypeReadyLessons = lessons.filter((lesson) => lesson.gameplayStatus === 'prototype_ready');
  const fullExperienceLessons = lessons.filter((lesson) => lesson.deliveryStatus === 'full_experience');
  const exclusiveLessons = lessons.filter((lesson) => lesson.prototypeKind === 'exclusive');
  const placeholderLessons = lessons.filter((lesson) => lesson.gameplayStatus === 'placeholder');

  return (
    <main className="student-shell dashboard-shell test-lab-shell">
      <section className="hero-panel test-lab-hero">
        <span className="eyebrow">TEST LAB / PROJECT SNAPSHOT</span>
        <h1>项目测试页</h1>
        <p>这个页面用于你快速确认当前项目推进到哪里、哪些课次能直接试玩、以及学生端 / 教师端 / 家长端 / 管理端目前各自承接了什么。</p>
        <div className="dashboard-meta-list top-gap">
          <span>项目主状态：小学教材首轮结构化已完成，学生端正式前端主链路已打通第一轮闭环。</span>
          <span>当前重点：冻结 31 节演示课次，其中 13 节可完整体验，优先验证学生端任务流和样板玩法回流。</span>
          <span>测试建议：先看下方“推荐测试路径”，再切到“学生端”亲自跑一节完整体验课。</span>
        </div>
      </section>

      <section className="panel-card dashboard-grid-4 test-lab-kpi-grid">
        <div className="warehouse-stat test-kpi-card">
          <strong>{lessons.length}</strong>
          <span>当前冻结演示课次</span>
        </div>
        <div className="warehouse-stat test-kpi-card">
          <strong>{fullExperienceLessons.length}</strong>
          <span>可完整体验</span>
        </div>
        <div className="warehouse-stat test-kpi-card">
          <strong>{prototypeReadyLessons.length}</strong>
          <span>已接玩法课次</span>
        </div>
        <div className="warehouse-stat test-kpi-card">
          <strong>{exclusiveLessons.length}</strong>
          <span>专属样板玩法</span>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>当前进度一眼看懂</h2>
          <span>把整个项目拆成 4 个你现在能直接感知的层</span>
        </div>
        <div className="task-stage-list test-stage-grid">
          <div className="prototype-stage-card test-stage-card">
            <strong>1. 教材数据层</strong>
            <p>小学全学科首轮结构化已完成，任务映射首版已经产出，支撑了这批演示课次。</p>
          </div>
          <div className="prototype-stage-card test-stage-card">
            <strong>2. 学生端闭环</strong>
            <p>正式前端已能跑通“选课 → 学习路径 → 三段任务流 → 核心玩法 → 回流复盘 → 课程结算”。</p>
          </div>
          <div className="prototype-stage-card test-stage-card">
            <strong>3. 样板玩法层</strong>
            <p>目前已落 4 个专属样板玩法，并配了一批模板玩法和稳定承接容器。</p>
          </div>
          <div className="prototype-stage-card test-stage-card">
            <strong>4. 多端说明层</strong>
            <p>教师端 / 家长端 / 管理端已具备本周交付解释骨架，用于演示与内部收口。</p>
          </div>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>推荐测试路径</h2>
          <span>建议先跑最能体现价值的路径</span>
        </div>
        <div className="lesson-list dashboard-lesson-list test-path-grid">
          <div className="lesson-card test-path-card">
            <small>路径 A · 推荐优先</small>
            <strong>学生端完整闭环测试</strong>
            <p>切到“学生端”，任选一节可完整体验课，依次测试选课、选路径、第 1 关、第 2 关玩法、第 3 关复盘和结算页。</p>
            <div className="dashboard-meta-list">
              <span>重点看：是否能顺畅进入第 2 关核心玩法</span>
              <span>重点看：完成玩法后是否自动回到第 3 关</span>
              <span>重点看：最终结算文案是否统一</span>
            </div>
          </div>
          <div className="lesson-card test-path-card">
            <small>路径 B</small>
            <strong>样板玩法体验测试</strong>
            <p>优先试 4 节专属样板课，确认玩法差异感、反馈提示和返回任务流动作是否正常。</p>
            <div className="dashboard-meta-list">
              <span>专属玩法：{exclusiveLessons.map((lesson) => lesson.lessonTitle).join('、')}</span>
            </div>
          </div>
          <div className="lesson-card test-path-card">
            <small>路径 C</small>
            <strong>多端讲解测试</strong>
            <p>切换教师端、家长端、管理端，确认各页数据口径是否一致，能否支撑你对外演示。</p>
            <div className="dashboard-meta-list">
              <span>教师端：看布置范围和学生跟进</span>
              <span>家长端：看陪学课次样本</span>
              <span>管理端：看覆盖率、玩法结构和迁移优先级</span>
            </div>
          </div>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>当前可测课次概览</h2>
          <span>按学科看你现在手里有哪些可用测试样本</span>
        </div>
        <div className="lesson-list dashboard-lesson-list test-lesson-grid">
          {teacherStats.groupedLessons.map((group) => {
            const subjectFullExperience = group.lessons.filter((lesson) => lesson.deliveryStatus === 'full_experience');
            const subjectReady = group.lessons.filter((lesson) => lesson.gameplayStatus === 'prototype_ready');
            const subjectEmoji = subjectEmojiMap[group.subject] ?? '📘';

            return (
              <div key={group.subject} className="lesson-card test-subject-card">
                <small>{subjectEmoji} {group.subject}</small>
                <strong>{group.lessons.length} 节已纳入测试范围</strong>
                <div className="dashboard-meta-list top-gap">
                  <span>可完整体验：{subjectFullExperience.length} 节</span>
                  <span>已接玩法：{subjectReady.length} 节</span>
                  <span>占位承接：{group.lessons.length - subjectReady.length} 节</span>
                  <span>
                    代表课：{group.lessons.slice(0, 3).map((lesson) => lesson.lessonTitle).join('、')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>4 个专属样板玩法</h2>
          <span>这些是当前最值得重点试玩的核心内容</span>
        </div>
        <div className="lesson-list dashboard-lesson-list test-exclusive-grid">
          {exclusiveLessons.map((lesson) => (
            <div key={`${lesson.taskId ?? lesson.lessonTitle}-${lesson.lessonTitle}-exclusive`} className="lesson-card test-exclusive-card">
              <small>{lesson.subject} · {lesson.grade}{lesson.term}</small>
              <strong>{lesson.lessonTitle}</strong>
              <p>{lesson.prototypeLabel ?? '专属玩法'}</p>
              <div className="dashboard-meta-list">
                <span>玩法模板：{lesson.playTemplate ?? '未标记'}</span>
                <span>核心目标：{lesson.taskStages[1]?.goal ?? '待补充'}</span>
                <span>回流提示：{lesson.reviewHint ?? '完成后继续第 3 关复盘'}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>多端当前状态</h2>
          <span>这部分是给你做整体判断用的</span>
        </div>
        <div className="dashboard-grid-3 test-terminal-grid">
          <div className="prototype-stage-card test-terminal-card">
            <strong>学生端</strong>
            <p>目前是完成度最高的一端，适合直接拿来做主测试入口。</p>
            <div className="dashboard-meta-list top-gap">
              <span>可完整体验：{fullExperienceLessons.length} 节</span>
              <span>已接玩法：{prototypeReadyLessons.length} 节</span>
              <span>建议优先测三段式任务流闭环</span>
            </div>
          </div>
          <div className="prototype-stage-card test-terminal-card">
            <strong>教师端</strong>
            <p>重点是“本周怎么布置、怎么讲、怎么追踪”，已经具备演示骨架。</p>
            <div className="dashboard-meta-list top-gap">
              <span>推荐课包：{teacherStats.assignmentPresets.length} 组</span>
              <span>班级执行样本：{teacherStats.classExecutionOverview.length} 个</span>
              <span>风险学生样本：{teacherStats.studentSnapshots.flatMap((group) => group.students).length} 条</span>
            </div>
          </div>
          <div className="prototype-stage-card test-terminal-card">
            <strong>家长端</strong>
            <p>当前还是陪学骨架页，够展示方向，但不是本轮主要测试对象。</p>
            <div className="dashboard-meta-list top-gap">
              <span>推荐陪学课次：{parentStats.recommendedLessons.length} 条</span>
              <span>学科统计：{parentStats.subjectHighlights.length} 组</span>
            </div>
          </div>
        </div>
        <div className="prototype-stage-card top-gap test-terminal-card admin-terminal-card">
          <strong>管理端</strong>
          <p>已经能用于解释“这周做到哪、哪些是样板、哪些还在迁移队列”，适合你自己快速判断项目收口情况。</p>
          <div className="dashboard-meta-list top-gap">
            <span>覆盖课次：{adminStats.mappedLessons} 节</span>
            <span>占位玩法：{placeholderLessons.length} 节</span>
            <span>优先迁移建议：{adminStats.bindingSummary.nextMigrationLesson}</span>
          </div>
        </div>
      </section>
    </main>
  );
}
