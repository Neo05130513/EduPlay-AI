import type { LessonSummary, StudentTaskFlowState } from '../../types/student';

interface CourseOverviewPanelProps {
  lesson: LessonSummary;
  taskFlowState: StudentTaskFlowState;
  onPathSelect: (mode: 'learnFirst' | 'directStart') => void;
}

function getAgeBand(grade: string) {
  if (grade.includes('一年级') || grade.includes('二年级')) return 'lower';
  if (grade.includes('三年级') || grade.includes('四年级')) return 'middle';
  return 'upper';
}

export function CourseOverviewPanel({ lesson, taskFlowState, onPathSelect }: CourseOverviewPanelProps) {
  const playStatusText =
    lesson.gameplayStatus !== 'prototype_ready'
      ? '已接入稳定任务容器'
      : lesson.prototypeKind === 'exclusive'
        ? '已接入专属玩法'
        : '已接入模板玩法';

  const ageBand = getAgeBand(lesson.grade);
  const experiencePack =
    ageBand === 'lower'
      ? '低年级探索包：更偏具象操作、即时反馈和轻收集感。'
      : ageBand === 'middle'
        ? '中年级推进包：更偏任务推进、节奏反馈和策略过渡。'
        : '高年级挑战包：更偏目标拆解、结构推演和结果封板。';

  const pathLabel =
    !taskFlowState.hasChosenPath
      ? '请选择今天的学习路径'
      : taskFlowState.entryMode === 'learnFirst'
        ? '当前路径：先学知识，再进入闯关'
        : '当前路径：直接开始闯关';

  const isWarehouseLesson = lesson.lessonTitle === '分类与整理';
  const selectedPathTone =
    !taskFlowState.hasChosenPath
      ? '尚未出发'
      : taskFlowState.entryMode === 'learnFirst'
        ? '已选择“先学知识，再闯关”'
        : '已选择“直接开始闯关”';

  return (
    <section className="panel-card course-overview">
      <div className="panel-head compact">
        <span className="lesson-badge">{lesson.subject}</span>
        <span className={`track-pill ${lesson.gameplayStatus === 'prototype_ready' ? 'done' : ''}`}>
          {playStatusText}
        </span>
      </div>
      <h2>{lesson.lessonTitle}</h2>
      <p>
        {lesson.grade}
        {lesson.term} · {lesson.moduleTitle} · 约 {lesson.sessionMinutes} 分钟
      </p>

      <div className="prototype-stage-card overview-meta-card">
        <strong>本课体验说明</strong>
        <p>{experiencePack}</p>
      </div>

      {isWarehouseLesson ? (
        <>
          <section className="warehouse-course-hero-card">
            <div className="warehouse-course-hero-top">
              <div>
                <span className="eyebrow">STAR DEPOT / WORLD HOME</span>
                <h3>星光仓库修复站</h3>
                <p>小狐星正在等你接手今天的整理任务：先看懂分类标准，再一轮轮把仓库重新点亮。</p>
              </div>
              <div className="warehouse-course-hero-avatar">🦊</div>
            </div>

            <div className="warehouse-course-goals-grid">
              <div className="warehouse-course-goal-card">
                <strong>今天目标 1</strong>
                <p>看懂什么叫“分类标准”，先定规则再整理。</p>
              </div>
              <div className="warehouse-course-goal-card">
                <strong>今天目标 2</strong>
                <p>学会同一批物品换标准后，结果为什么会变。</p>
              </div>
              <div className="warehouse-course-goal-card">
                <strong>今天目标 3</strong>
                <p>完成整库修复，把方法带回生活里的整理任务。</p>
              </div>
            </div>

            <div className="warehouse-course-reward-row">
              <span className="warehouse-reward-pill">🏮 点亮 5 轮修复进度</span>
              <span className="warehouse-reward-pill">🏅 获得仓库修复徽章</span>
              <span className="warehouse-reward-pill">🔊 可听提示陪你过关</span>
            </div>
          </section>

          <div className="prototype-stage-card overview-meta-card course-premium-callout warehouse-world-callout">
            <strong>重点样板课说明</strong>
            <p>这一课正在升级为高保真样板：包含知识准备、五轮修复任务、语音提示、音效反馈和更完整的复盘承接。</p>
          </div>

          <div className="warehouse-preview-grid">
            <div className="prototype-stage-card overview-meta-card warehouse-preview-card">
              <strong>世界设定</strong>
              <p>你会以“仓库整理小队长”的身份进入星光仓库修复站，跟着小狐星一轮轮把仓库点亮。</p>
            </div>
            <div className="prototype-stage-card overview-meta-card warehouse-preview-card">
              <strong>五轮结构</strong>
              <p>看懂任务板 → 基础整理 → 形状判断 → 切换标准重整 → 整库修复，任务会持续升级。</p>
            </div>
            <div className="prototype-stage-card overview-meta-card warehouse-preview-card">
              <strong>声音层</strong>
              <p>已接入语音播报、音效开关和“再听一次”入口，重点验证低识字孩子能否靠听完成任务。</p>
            </div>
          </div>

          <div className="warehouse-guided-knowledge-grid">
            <div className="prototype-stage-card warehouse-guided-knowledge-card">
              <div className="warehouse-guided-topline">
                <strong>知识准备</strong>
                <span>先定标准</span>
              </div>
              <p>先看任务板，再开始整理。同一轮只能按一个标准来分，不能一会儿按用途、一会儿按颜色。</p>
            </div>
            <div className="prototype-stage-card warehouse-guided-knowledge-card">
              <div className="warehouse-guided-topline">
                <strong>易错提醒</strong>
                <span>别凭感觉</span>
              </div>
              <p>看到熟悉物品也别急着放，要先问自己：这一轮到底按什么分？</p>
            </div>
            <div className="prototype-stage-card warehouse-guided-knowledge-card">
              <div className="warehouse-guided-topline">
                <strong>进入玩法前</strong>
                <span>准备开工</span>
              </div>
              <p>等会儿进入核心玩法后，你会先听任务提示，再从入口货架一路修到整库恢复。</p>
            </div>
          </div>

          <div className="warehouse-departure-panel">
            <div className="warehouse-departure-topline">
              <div>
                <strong>今日出发状态</strong>
                <p>{selectedPathTone} · 先选路径，再正式出发进入任务板。</p>
              </div>
              <span className={`warehouse-departure-badge ${taskFlowState.hasChosenPath ? 'ready' : ''}`}>
                {taskFlowState.hasChosenPath ? '已就绪' : '待选择'}
              </span>
            </div>
            <div className="warehouse-departure-grid">
              <div className={`warehouse-departure-card ${taskFlowState.entryMode === 'learnFirst' ? 'active' : ''}`}>
                <strong>路线 A · 先学知识</strong>
                <p>先快速进入知识卡和任务目标，再去修复仓库，适合第一次体验这节课。</p>
              </div>
              <div className={`warehouse-departure-card ${taskFlowState.entryMode === 'directStart' ? 'active' : ''}`}>
                <strong>路线 B · 直接开工</strong>
                <p>直接进入三段式任务流，尽快前往第 2 关核心修复，适合已经了解规则的孩子。</p>
              </div>
            </div>
          </div>
        </>
      ) : null}

      <div className="goal-block">
        <h3>今天学完，你会更熟练地做到</h3>
        <ul>
          {lesson.learningGoals.map((goal) => (
            <li key={goal}>{goal}</li>
          ))}
        </ul>
      </div>

      <div className="tag-row">
        {lesson.tags.map((tag) => (
          <span key={tag} className="tag-pill">
            {tag}
          </span>
        ))}
      </div>

      <div className="prototype-stage-card overview-meta-card">
        <strong>玩法接入方式</strong>
        <p>
          {lesson.prototypeLabel ?? '核心任务玩法'} · {lesson.playTemplate ?? 'generic_task'} · {playStatusText}
        </p>
      </div>

      <div className="prototype-stage-card overview-meta-card">
        <strong>学习路径</strong>
        <p>{pathLabel}</p>
      </div>

      <div className="path-actions">
        <button className="primary-btn" type="button" onClick={() => onPathSelect('learnFirst')}>
          先学知识，再闯关
        </button>
        <button className="secondary-btn" type="button" onClick={() => onPathSelect('directStart')}>
          直接开始闯关
        </button>
      </div>
    </section>
  );
}
