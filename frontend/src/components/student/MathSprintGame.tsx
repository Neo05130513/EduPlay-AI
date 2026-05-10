import { useMemo, useState } from 'react';
import { buildExclusiveLessonGameMeta } from '../../data/exclusiveLessonGameMeta';
import type { LessonSummary } from '../../types/student';

interface MathSprintGameProps {
  lesson: LessonSummary;
  onComplete: () => void;
}

function getAgeBand(grade: string) {
  if (grade.includes('一年级') || grade.includes('二年级')) return 'lower';
  if (grade.includes('三年级') || grade.includes('四年级')) return 'middle';
  return 'upper';
}

export function MathSprintGame({ lesson, onComplete }: MathSprintGameProps) {
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [toast, setToast] = useState('进入连击模式，先判断哪种策略最合适。');
  const [comboCount, setComboCount] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const ageBand = getAgeBand(lesson.grade);
  const exclusiveMeta = buildExclusiveLessonGameMeta(lesson);
  const worldMeta =
    ageBand === 'lower'
      ? {
          title: exclusiveMeta.worldTitle,
          reward: exclusiveMeta.reward,
          tone: exclusiveMeta.tone,
          feedback: exclusiveMeta.feedback,
        }
      : ageBand === 'middle'
        ? {
            title: exclusiveMeta.worldTitle,
            reward: exclusiveMeta.reward,
            tone: exclusiveMeta.tone,
            feedback: exclusiveMeta.feedback,
          }
        : {
            title: exclusiveMeta.worldTitle,
            reward: exclusiveMeta.reward,
            tone: exclusiveMeta.tone,
            feedback: exclusiveMeta.feedback,
          };

  const rounds = useMemo(
    () => [
      { stageName: '起手判断', prompt: `为《${lesson.lessonTitle}》选择第一步计算策略`, correct: '先拆分再计算' },
      { stageName: '链路推进', prompt: `继续推进《${lesson.lessonTitle}》的第二步`, correct: '保持数位或数量关系' },
      { stageName: '结果校验', prompt: `最后检查《${lesson.lessonTitle}》结果`, correct: '回看是否符合题意' },
    ],
    [lesson.lessonTitle]
  );

  const current = rounds[round];
  const options = [current.correct, '只看一个数字直接答', '跳过检查直接提交'];

  const submit = () => {
    if (!selected) {
      setToast('先选一个连击策略。');
      return;
    }
    if (selected !== current.correct) {
      setToast('这一步还不够稳，换一个更合理的策略。');
      return;
    }
    const nextCombo = comboCount + 1;
    setComboCount(nextCombo);
    if (round === rounds.length - 1) {
      setShowResult(true);
      setToast('计算连击完成，可以把结果带回任务流复盘了。');
      return;
    }
    setRound((prev) => prev + 1);
    setSelected(null);
    setToast(`已完成「${current.stageName}」，当前连击 ${nextCombo} 次。`);
  };

  return (
    <section className="panel-card template-game-shell">
      <div className="panel-head">
        <div>
          <span className="eyebrow">🧩 模板承接玩法</span>
          <span className="eyebrow">{exclusiveMeta.badge}</span>
          <h2>{worldMeta.title}</h2>
        </div>
        <span>{lesson.grade}{lesson.term} · {exclusiveMeta.scene}</span>
      </div>

      <div className="lesson-list dashboard-lesson-list top-gap">
        <div className="lesson-card">
          <small>当前回合</small>
          <strong>{current.stageName}</strong>
          <p>{current.prompt}</p>
        </div>
        <div className="lesson-card">
          <small>连击进度</small>
          <strong>{comboCount}/{rounds.length}</strong>
          <p>{worldMeta.tone}</p>
        </div>
        <div className="lesson-card">
          <small>完成奖励</small>
          <strong>{worldMeta.reward}</strong>
          <p>{worldMeta.feedback}</p>
        </div>
      </div>

      <div className="lesson-list dashboard-lesson-list top-gap">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className={`lesson-card ${selected === option ? 'active-card' : ''}`}
            onClick={() => setSelected(option)}
          >
            <strong>{option}</strong>
            <p>{selected === option ? '当前已锁定' : '点击作为本回合策略'}</p>
          </button>
        ))}
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>本回合目标</strong>
        <p>{current.correct}</p>
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>当前反馈</strong>
        <p>{worldMeta.feedback}</p>
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>回流提示</strong>
        <p>完成本轮后会统一回到任务流第 3 关复盘，把计算策略收回来。</p>
      </div>

      {showResult ? (
        <div className="prototype-stage-card top-gap">
          <strong>连击结果</strong>
          <p>本次共完成 {comboCount}/{rounds.length} 次有效连击，当前课次的核心计算链路已经全部打通。</p>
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
            锁定并冲刺
          </button>
        )}
      </div>
    </section>
  );
}
