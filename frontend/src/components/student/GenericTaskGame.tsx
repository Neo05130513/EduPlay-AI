import { useMemo, useState } from 'react';
import { buildExclusiveLessonGameMeta } from '../../data/exclusiveLessonGameMeta';
import type { LessonSummary } from '../../types/student';

interface GenericTaskGameProps {
  lesson: LessonSummary;
  onComplete: () => void;
}

function getAgeBand(grade: string) {
  if (grade.includes('一年级') || grade.includes('二年级')) return 'lower';
  if (grade.includes('三年级') || grade.includes('四年级')) return 'middle';
  return 'upper';
}

export function GenericTaskGame({ lesson, onComplete }: GenericTaskGameProps) {
  const [step, setStep] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [toast, setToast] = useState('任务舱已开启，先锁定这节课最值得带走的目标。');
  const [showResult, setShowResult] = useState(false);

  const ageBand = getAgeBand(lesson.grade);
  const exclusiveMeta = buildExclusiveLessonGameMeta(lesson);
  const worldMeta =
    ageBand === 'lower'
      ? { title: exclusiveMeta.worldTitle, reward: exclusiveMeta.reward, tone: exclusiveMeta.tone }
      : ageBand === 'middle'
        ? { title: exclusiveMeta.worldTitle, reward: exclusiveMeta.reward, tone: exclusiveMeta.tone }
        : { title: exclusiveMeta.worldTitle, reward: exclusiveMeta.reward, tone: exclusiveMeta.tone };

  const missionStages = useMemo(
    () => [
      {
        title: '任务定标',
        subtitle: ageBand === 'upper' ? '先定义当前课次的核心目标与优先级' : '先决定这一课最核心的目标',
        prompt: '从本课学习目标中选出最值得优先攻克的一项。',
        options: lesson.learningGoals.slice(0, 3),
        reward: worldMeta.reward,
      },
      {
        title: '核心推进',
        subtitle: ageBand === 'upper' ? '为任务选择最优推进路径' : '为任务选择最稳的推进方式',
        prompt: '根据当前课次的核心任务，挑出最合适的行动路径。',
        options: [lesson.taskStages[1]?.goal ?? '完成核心任务', lesson.taskStages[0]?.goal ?? '完成热身', '直接跳过任务'],
        reward: ageBand === 'upper' ? '锁定推进策略' : '点亮核心模块',
      },
      {
        title: '结果封板',
        subtitle: ageBand === 'upper' ? '收束本课结果并形成复盘结论' : '把本节课真正收回来',
        prompt: '回顾完成这节课后最应该留下的结果。',
        options: [lesson.reviewHint ?? `回顾《${lesson.lessonTitle}》的关键收获`, lesson.taskStages[2]?.goal ?? '完成复盘', '不需要回顾'],
        reward: ageBand === 'upper' ? '生成任务结论' : '生成复盘记录',
      },
    ],
    [ageBand, lesson.learningGoals, lesson.lessonTitle, lesson.reviewHint, lesson.taskStages, worldMeta.reward]
  );

  const currentStage = missionStages[step];
  const safeOptions = currentStage.options.filter(Boolean);

  const submit = () => {
    if (!selectedOption) {
      setToast('先锁定一项内容，再提交当前步骤。');
      return;
    }

    const updated = [...completedSteps, currentStage.title];
    setCompletedSteps(updated);

    if (step === missionStages.length - 1) {
      setShowResult(true);
      setToast('任务舱完成收束，已经可以带着结果回到第 3 关复盘。');
      return;
    }

    setStep((prev) => prev + 1);
    setSelectedOption(null);
    setToast(`已完成「${currentStage.title}」，继续推进下一段任务。`);
  };

  return (
    <section className="panel-card template-game-shell">
      <div className="panel-head">
        <div>
          <span className="eyebrow">🧠 统一承接玩法</span>
          <span className="eyebrow">{exclusiveMeta.badge}</span>
          <h2>{worldMeta.title}</h2>
        </div>
        <span>{lesson.grade}{lesson.term} · {exclusiveMeta.scene}</span>
      </div>

      <div className="lesson-list dashboard-lesson-list top-gap">
        <div className="lesson-card">
          <small>当前阶段</small>
          <strong>{currentStage.title}</strong>
          <p>{currentStage.subtitle}</p>
        </div>
        <div className="lesson-card">
          <small>推进进度</small>
          <strong>{completedSteps.length}/{missionStages.length}</strong>
          <p>{worldMeta.tone}</p>
        </div>
        <div className="lesson-card">
          <small>阶段奖励</small>
          <strong>{currentStage.reward}</strong>
          <p>每完成一步都会点亮一块任务面板</p>
        </div>
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>{currentStage.title}</strong>
        <p>{currentStage.prompt}</p>
      </div>

      <div className="lesson-list dashboard-lesson-list top-gap">
        {safeOptions.map((option) => (
          <button
            key={option}
            type="button"
            className={`lesson-card ${selectedOption === option ? 'active-card' : ''}`}
            onClick={() => setSelectedOption(option)}
          >
            <strong>{option}</strong>
            <p>{selectedOption === option ? '已锁定为当前方案' : '点击作为当前方案'}</p>
          </button>
        ))}
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>回流提示</strong>
        <p>{exclusiveMeta.feedback}</p>
      </div>

      {showResult ? (
        <div className="prototype-stage-card top-gap">
          <strong>任务结算</strong>
          <p>本课已完成「定标 → 推进 → 封板」三段任务，当前结果可以直接带回任务流复盘。</p>
        </div>
      ) : null}

      <div className="resume-note top-gap">✨ {toast}</div>

      <div className="action-row top-gap">
        {showResult ? (
          <button type="button" className="primary-btn" onClick={onComplete}>
            {exclusiveMeta.completionLabel}
          </button>
        ) : (
          <button type="button" className="primary-btn" onClick={submit}>
            锁定并推进
          </button>
        )}
      </div>
    </section>
  );
}
