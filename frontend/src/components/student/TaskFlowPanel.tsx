import type { LessonSummary, StageId, StudentTaskFlowState } from '../../types/student';
import type { StudentProgressRecord } from '../../types/dashboardActions';
import { isStageCompleted } from '../../state/studentTaskFlow';

interface TaskFlowPanelProps {
  lesson: LessonSummary;
  taskFlowState: StudentTaskFlowState;
  progressRecord?: StudentProgressRecord;
  onStageSelect: (stage: StageId) => void;
  onCompleteStage: (stage: StageId) => void;
  onEnterPrototype: (practiceFocus?: string) => void;
}

const STAGE_LABELS = ['热身准备', '核心闯关', '复盘加固'] as const;

export function TaskFlowPanel({
  lesson,
  taskFlowState,
  progressRecord,
  onStageSelect,
  onCompleteStage,
  onEnterPrototype,
}: TaskFlowPanelProps) {
  const currentStage = lesson.taskStages[taskFlowState.currentStage];
  const hasPrototype = Boolean(lesson.prototypeGame);
  const nextGameLabel = lesson.prototypeLabel ?? (hasPrototype ? '开始核心玩法' : '进入任务');
  const unlockedStage = taskFlowState.completedStages.length;
  const isWarehouseLesson = lesson.lessonTitle === '分类与整理';
  const missionReady = taskFlowState.hasChosenPath && taskFlowState.currentStage === 1;
  const reviewReady = taskFlowState.currentStage === 2;
  const mistakeTraps = progressRecord?.gameMistakeTraps ?? [];
  const knowledgeBadges = progressRecord?.gameKnowledgeBadges ?? [];
  const repairedTraps = progressRecord?.gameRepairedTraps ?? [];
  const hasGameReview = taskFlowState.currentStage === 2 && (mistakeTraps.length > 0 || knowledgeBadges.length > 0 || repairedTraps.length > 0);

  return (
    <section className="panel-card">
      <div className="panel-head">
        <h2>③ 三段式任务流</h2>
        <span>
          已完成 {taskFlowState.completedStages.length}/{lesson.taskStages.length} 关
        </span>
      </div>

      {!taskFlowState.hasChosenPath ? (
        <div className="prototype-stage-card overview-meta-card">
          <strong>先确定学习路径</strong>
          <p>选好“先学知识，再闯关”或“直接开始闯关”后，就能进入今天这节课的三段式学习任务。</p>
        </div>
      ) : null}

      {taskFlowState.showLearnCards ? (
        <div className="prototype-stage-card overview-meta-card">
          <strong>知识预热卡</strong>
          <p>
            先看一眼本课重点：{lesson.learningGoals.slice(0, 2).join('；')}
            {lesson.learningGoals.length > 2 ? '……' : ''}
          </p>
        </div>
      ) : null}

      {isWarehouseLesson ? (
        <>
          <div className="warehouse-stage-brief-grid top-gap">
            <div className="prototype-stage-card warehouse-stage-brief-card">
              <strong>第 1 关 · 任务板预热</strong>
              <p>先听任务播报，知道这轮要按什么标准整理，别一上来就凭感觉放物品。</p>
            </div>
            <div className="prototype-stage-card warehouse-stage-brief-card">
              <strong>第 2 关 · 仓库修复</strong>
              <p>核心玩法会跑 5 轮修复：基础整理、形状判断、切换标准和整库恢复都会出现。</p>
            </div>
            <div className="prototype-stage-card warehouse-stage-brief-card">
              <strong>第 3 关 · 分类回看</strong>
              <p>回流后会复盘“先定标准、再分类、最后检查”的完整方法，不只停在玩完就结束。</p>
            </div>
          </div>

          <div className={`warehouse-mission-board ${missionReady ? 'ready' : ''}`}>
            <div className="warehouse-mission-board-top">
              <div>
                <strong>出发任务板</strong>
                <p>
                  {missionReady
                    ? '路线已确认，仓库修复任务板已经点亮，可以正式出发进入第 2 关。'
                    : '先完成路径选择和前置阶段，任务板就会点亮。'}
                </p>
              </div>
              <span className={`warehouse-mission-state ${missionReady ? 'ready' : ''}`}>
                {missionReady ? '准许出发' : '待解锁'}
              </span>
            </div>
            <div className="warehouse-mission-checklist">
              <span className={`warehouse-check-item ${taskFlowState.hasChosenPath ? 'done' : ''}`}>
                {taskFlowState.hasChosenPath ? '✅' : '•'} 已选学习路径
              </span>
              <span className={`warehouse-check-item ${taskFlowState.currentStage >= 1 ? 'done' : ''}`}>
                {taskFlowState.currentStage >= 1 ? '✅' : '•'} 已进入核心闯关阶段
              </span>
              <span className={`warehouse-check-item ${missionReady ? 'done' : ''}`}>
                {missionReady ? '✅' : '•'} 可进入仓库修复
              </span>
            </div>
          </div>
        </>
      ) : null}

      <div className="task-stage-list">
        {lesson.taskStages.map((stage, index) => {
          const stageId = index as StageId;
          const done = isStageCompleted(taskFlowState, stageId);
          const active = taskFlowState.currentStage === index;
          const locked = !taskFlowState.hasChosenPath || index > unlockedStage;
          return (
            <button
              type="button"
              key={stage.title}
              className={`task-stage-card ${active ? 'active' : ''} ${done ? 'done' : ''}`}
              onClick={() => onStageSelect(stageId)}
              disabled={locked}
            >
              <div className="task-stage-top">
                <div>
                  <h3>
                    {index + 1}. {STAGE_LABELS[index] ?? stage.title}
                    {done ? ' · 已完成' : locked ? ' · 待解锁' : ''}
                  </h3>
                  <p>{stage.play}</p>
                </div>
                <span className="reward-pill">{done ? '✅ 已完成' : locked ? '待开始' : stage.reward}</span>
              </div>
              <p className="stage-goal">{stage.goal}</p>
            </button>
          );
        })}
      </div>

      <div className="play-panel">
        <div className="panel-head compact">
          <h3>当前阶段：{STAGE_LABELS[taskFlowState.currentStage] ?? currentStage.title}</h3>
          <span>{currentStage.play}</span>
        </div>
        <p className="stage-goal">{currentStage.goal}</p>

        {taskFlowState.currentStage === 1 ? (
          <div className="resume-note">
            {hasPrototype
              ? '🎮 第 2 关会进入这节课已接入的核心玩法，完成后自动回到第 3 关复盘。'
              : '🧩 第 2 关会进入稳定任务容器，先保证核心闯关完整承接，完成后自动回到第 3 关复盘。'}
          </div>
        ) : null}

        {taskFlowState.currentStage === 1 && isWarehouseLesson ? (
          <div className="prototype-stage-card overview-meta-card warehouse-hifi-note">
            <strong>样板课当前强化重点</strong>
            <p>这一关已经升级为“星光仓库修复站”：支持知识准备区、音频控制、五轮进度条、修复评分和生活迁移复盘。</p>
          </div>
        ) : null}

        {taskFlowState.currentStage === 1 && isWarehouseLesson ? (
          <div className="warehouse-launch-panel">
            <div>
              <strong>准备进入核心玩法</strong>
              <p>
                {missionReady
                  ? '任务板已点亮，小狐星已经准备好带你进入仓库修复。'
                  : '先把当前步骤走到“核心闯关”这一关，任务板就会亮起。'}
              </p>
            </div>
            <span className={`warehouse-launch-badge ${missionReady ? 'ready' : ''}`}>
              {missionReady ? '🚀 可以出发' : '🕒 还未出发'}
            </span>
          </div>
        ) : null}

        {taskFlowState.currentStage === 2 && taskFlowState.resumeAfterPrototype ? (
          <div className="resume-note success">
            ✨ 你已经完成核心闯关，现在进入最后一步复盘加固，把今天学会的内容再巩固一遍。
          </div>
        ) : null}

        {hasGameReview ? (
          <div className="prototype-stage-card overview-meta-card lesson-adaptive-review">
            <strong>根据刚才游戏生成的复盘任务</strong>
            <p>
              {mistakeTraps.length > 0
                ? `刚才最需要巩固的是：${mistakeTraps[0]}。`
                : `刚才已经点亮了：${knowledgeBadges.slice(0, 2).join('、')}。`}
            </p>
            <div className="dashboard-meta-list top-gap">
              {typeof progressRecord?.gameScore === 'number' ? <span>本轮星能：{progressRecord.gameScore}</span> : null}
              {progressRecord?.gameRank ? <span>游戏评级：{progressRecord.gameRank}</span> : null}
              {knowledgeBadges.slice(0, 3).map((badge) => <span key={`${badge}-badge`}>已掌握：{badge}</span>)}
              {mistakeTraps.slice(0, 3).map((trap) => <span key={`${trap}-trap`}>再练一次：{trap}</span>)}
              {repairedTraps.slice(0, 3).map((trap) => <span key={`${trap}-repaired`}>已修复：{trap}</span>)}
            </div>
            <div className="warehouse-review-reflection-grid top-gap">
              <div className="prototype-stage-card warehouse-review-reflection-card">
                <strong>1. 回看错误点</strong>
                <p>{mistakeTraps[0] ?? '选择一个刚才点亮的知识徽章，说说它为什么能帮助你过关。'}</p>
              </div>
              <div className="prototype-stage-card warehouse-review-reflection-card">
                <strong>2. 说出正确方法</strong>
                <p>{lesson.learningGoals[0] ?? lesson.taskStages[2]?.goal ?? '把本课关键方法按顺序说一遍。'}</p>
              </div>
              <div className="prototype-stage-card warehouse-review-reflection-card">
                <strong>3. 再迁移一次</strong>
                <p>换一个生活场景或新题目，用同样方法解释一遍，确认不是只会玩这一关。</p>
              </div>
            </div>
            {mistakeTraps[0] ? (
              <div className="action-row top-gap">
                <button type="button" className="secondary-btn" onClick={() => onEnterPrototype(mistakeTraps[0])}>
                  针对这个错因再练一次
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {taskFlowState.currentStage === 2 && isWarehouseLesson ? (
          <>
            <div className={`warehouse-review-board ${reviewReady ? 'ready' : ''}`}>
              <div className="warehouse-review-board-top">
                <div>
                  <strong>复盘任务板</strong>
                  <p>把刚刚在仓库里做过的事说清楚：你用过哪些标准？为什么同一批物品换标准后结果会变？</p>
                </div>
                <span className="warehouse-review-badge ready">开始回收方法</span>
              </div>
              <div className="warehouse-review-checklist">
                <span className="warehouse-check-item done">✅ 说出先定标准</span>
                <span className="warehouse-check-item done">✅ 说出分类结果会跟着标准变化</span>
                <span className="warehouse-check-item done">✅ 说出整理后要检查</span>
              </div>
            </div>

            <div className="warehouse-review-reflection-grid">
              <div className="prototype-stage-card warehouse-review-reflection-card">
                <strong>今天你用过哪些标准？</strong>
                <p>可以回想：按用途分、按颜色分、按形状分。不同轮次里，你看到的是同一批物品，但整理结果不一样。</p>
              </div>
              <div className="prototype-stage-card warehouse-review-reflection-card">
                <strong>为什么结果会变？</strong>
                <p>因为分类不是只有一个答案，而是要先看这一轮规定的标准。标准变了，分法就会变。</p>
              </div>
              <div className="prototype-stage-card warehouse-review-reflection-card">
                <strong>生活迁移题</strong>
                <p>如果现在要整理书包，你会先按用途分，还是按颜色分？说说你为什么会这样选。</p>
              </div>
            </div>
          </>
        ) : null}

        <div className="action-row">
          {!taskFlowState.hasChosenPath ? null : taskFlowState.currentStage === 1 ? (
            <button type="button" className="primary-btn" onClick={() => onEnterPrototype()}>
              {hasPrototype ? `进入核心玩法：${nextGameLabel}` : `进入核心任务：${nextGameLabel}`}
            </button>
          ) : (
            <button type="button" className="primary-btn" onClick={() => onCompleteStage(taskFlowState.currentStage)}>
              {taskFlowState.currentStage === 2 ? '完成复盘，进入课程结算' : '完成当前阶段，继续下一关'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
