import type { LessonSummary, StudentTaskFlowState } from '../../types/student';
import type { StudentProgressRecord } from '../../types/dashboardActions';

interface LessonSummaryViewProps {
  lesson: LessonSummary;
  taskFlowState: StudentTaskFlowState;
  progressRecord?: StudentProgressRecord;
}

export function LessonSummaryView({ lesson, taskFlowState, progressRecord }: LessonSummaryViewProps) {
  const finishedAllStages = taskFlowState.completedStages.length === lesson.taskStages.length;
  const isWarehouseLesson = lesson.lessonTitle === '分类与整理';
  const mistakeTraps = progressRecord?.gameMistakeTraps ?? [];
  const knowledgeBadges = progressRecord?.gameKnowledgeBadges ?? [];
  const repairedTraps = progressRecord?.gameRepairedTraps ?? [];

  return (
    <section className="panel-card summary-panel">
      <div className="panel-head">
        <h2>④ 课程结算</h2>
        <span>{finishedAllStages ? '本课已完成' : lesson.prototypeLabel ?? '等待完成核心任务'}</span>
      </div>

      <div className="summary-path-row">
        {['热身准备', '核心闯关', '复盘加固'].map((label, index) => {
          const done = taskFlowState.completedStages.includes(index as 0 | 1 | 2);
          return (
            <span key={label} className={`summary-step ${done ? 'done' : ''}`}>
              {done ? '✅' : '•'} {label}
            </span>
          );
        })}
      </div>

      <div className="prototype-stage-card overview-meta-card">
        <strong>本课完成情况</strong>
        <p>
          {finishedAllStages
            ? `你已经完成《${lesson.lessonTitle}》的热身、核心闯关和复盘加固，今天这节课已经顺利收尾。`
            : '完成三段式任务后，这里会展示本课收获、完成路径和下一步学习建议。'}
        </p>
      </div>

      <div className="prototype-stage-card overview-meta-card">
        <strong>本课掌握重点</strong>
        <p>{lesson.learningGoals.join('；')}</p>
      </div>

      {progressRecord?.gameCompletedAt ? (
        <div className="prototype-stage-card overview-meta-card lesson-adaptive-review">
          <strong>本次核心玩法结果</strong>
          <div className="dashboard-meta-list top-gap">
            {typeof progressRecord.gameScore === 'number' ? <span>星能：{progressRecord.gameScore}</span> : null}
            {progressRecord.gameRank ? <span>评级：{progressRecord.gameRank}</span> : null}
            {typeof progressRecord.gameEnergyLeft === 'number' ? <span>剩余能量：{progressRecord.gameEnergyLeft}</span> : null}
            {typeof progressRecord.gameComboBest === 'number' ? <span>最高连击：{progressRecord.gameComboBest}</span> : null}
            {typeof progressRecord.gameLevelCount === 'number' ? <span>完成关卡：{progressRecord.gameLevelCount}</span> : null}
          </div>
          <div className="warehouse-review-reflection-grid top-gap">
            <div className="prototype-stage-card warehouse-review-reflection-card">
              <strong>已点亮知识</strong>
              <p>{knowledgeBadges.length > 0 ? knowledgeBadges.join('；') : '完成复盘后会继续沉淀本课掌握点。'}</p>
            </div>
            <div className="prototype-stage-card warehouse-review-reflection-card">
              <strong>待巩固错因</strong>
              <p>{mistakeTraps.length > 0 ? mistakeTraps.join('；') : '本轮没有记录明显错因，可以继续挑战更高星级。'}</p>
            </div>
            <div className="prototype-stage-card warehouse-review-reflection-card">
              <strong>已修复错因</strong>
              <p>{repairedTraps.length > 0 ? repairedTraps.join('；') : '完成专项复练并达到二星/三星后，这里会显示已修复项。'}</p>
            </div>
            <div className="prototype-stage-card warehouse-review-reflection-card">
              <strong>下一次建议</strong>
              <p>
                {mistakeTraps.length > 0
                  ? `下次先练“${mistakeTraps[0]}”，再进入新关卡。`
                  : '可以尝试换一节课，看看能不能把今天的方法迁移过去。'}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {isWarehouseLesson ? (
        <>
          <div className="prototype-stage-card overview-meta-card course-premium-callout">
            <strong>样板课当前强化点</strong>
            <p>已强化为“仓库修复站”方向：重点验证孩子是否能靠语音理解任务、通过五轮连续整理真正掌握分类标准。</p>
          </div>

          <div className="warehouse-mastery-grid">
            <div className="prototype-stage-card warehouse-mastery-card">
              <strong>方法掌握</strong>
              <p>先定标准，再分类，最后检查结果是否同类放在一起。</p>
            </div>
            <div className="prototype-stage-card warehouse-mastery-card">
              <strong>世界反馈</strong>
              <p>入口货架、彩灯货架、形状仓和整库都会被依次点亮，孩子能看到自己真的在修复世界。</p>
            </div>
            <div className="prototype-stage-card warehouse-mastery-card">
              <strong>生活迁移</strong>
              <p>后续可以把“整理书包、整理玩具、整理文具”继续接成复习题，形成真正的课后迁移。</p>
            </div>
          </div>

          <div className="warehouse-summary-review-grid">
            <div className="prototype-stage-card warehouse-summary-review-card">
              <strong>本课真正学会的不是“把东西放进框里”</strong>
              <p>而是先问自己“这一轮按什么标准分”，再开始整理。只要标准不同，分法就会不同。</p>
            </div>
            <div className="prototype-stage-card warehouse-summary-review-card">
              <strong>今天出现过的标准</strong>
              <p>用途、颜色、形状都可以成为分类标准。你已经见过同一批物品因为标准变化而出现不同结果。</p>
            </div>
            <div className="prototype-stage-card warehouse-summary-review-card">
              <strong>回到生活里试一试</strong>
              <p>明天如果整理书包、玩具或文具，可以先说出你的标准，再动手整理，你会更像一个真正的小管理员。</p>
            </div>
          </div>
        </>
      ) : null}

      <div className="prototype-stage-card overview-meta-card">
        <strong>回流提示</strong>
        <p>{lesson.reviewHint ?? '完成核心闯关后，记得回到复盘加固，把关键知识点再巩固一遍。'}</p>
      </div>

      <p className="summary-copy">
        {finishedAllStages
          ? '恭喜你完成本课闭环，现在可以切换到下一节课，或者继续练习今天的重点内容。'
          : '当前课程已具备完整学习闭环：先选课，再确定路径，完成三段式任务，并在结尾统一收口。'}
      </p>
    </section>
  );
}
