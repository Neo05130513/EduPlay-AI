import { useMemo, useState } from 'react';
import { buildExclusiveLessonGameMeta } from '../../data/exclusiveLessonGameMeta';
import type { LessonSummary } from '../../types/student';

interface MathConceptGameProps {
  lesson: LessonSummary;
  onComplete: () => void;
}

function getAgeBand(grade: string) {
  if (grade.includes('一年级') || grade.includes('二年级')) return 'lower';
  if (grade.includes('三年级') || grade.includes('四年级')) return 'middle';
  return 'upper';
}

export function MathConceptGame({ lesson, onComplete }: MathConceptGameProps) {
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [toast, setToast] = useState('先读题目情境，再挑出最关键的数学线索。');
  const [solvedRounds, setSolvedRounds] = useState<number[]>([]);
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

  const rounds = useMemo(() => {
    const goals = lesson.learningGoals.length > 0 ? lesson.learningGoals : [`掌握《${lesson.lessonTitle}》核心概念`];
    return goals.slice(0, 3).map((goal, index) => ({
      title: `${lesson.lessonTitle} · 概念回合 ${index + 1}`,
      stageName: index === 0 ? '线索发现' : index === 1 ? '概念验证' : '模型回收',
      prompt: `围绕“${goal}”，选出最适合推进这一关的数学线索。`,
      correct: `抓住“${goal}”`,
      options: [`抓住“${goal}”`, '只看题目长度', '先随便猜一个结果'],
    }));
  }, [lesson.learningGoals, lesson.lessonTitle]);

  const current = rounds[round] ?? rounds[0];

  const submit = () => {
    if (!selected) {
      setToast('先选择一个数学线索。');
      return;
    }
    if (selected !== current.correct) {
      setToast('这条线索不够关键，再回到学习目标。');
      return;
    }
    const updated = [...solvedRounds, round + 1];
    setSolvedRounds(updated);
    if (round === rounds.length - 1) {
      setShowResult(true);
      setToast('概念闯关完成，可以把结果带回任务流复盘了。');
      return;
    }
    setRound((prev) => prev + 1);
    setSelected(null);
    setToast(`已完成「${current.stageName}」，进入下一回合。`);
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
          <small>当前环节</small>
          <strong>{current.stageName}</strong>
          <p>{current.title}</p>
        </div>
        <div className="lesson-card">
          <small>进度</small>
          <strong>{solvedRounds.length}/{rounds.length}</strong>
          <p>{worldMeta.tone}</p>
        </div>
        <div className="lesson-card">
          <small>完成奖励</small>
          <strong>{worldMeta.reward}</strong>
          <p>{worldMeta.feedback}</p>
        </div>
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>{current.title}</strong>
        <p>{current.prompt}</p>
      </div>

      <div className="lesson-list dashboard-lesson-list top-gap">
        {current.options.map((option) => (
          <button
            key={option}
            type="button"
            className={`lesson-card ${selected === option ? 'active-card' : ''}`}
            onClick={() => setSelected(option)}
          >
            <strong>{option}</strong>
            <p>{selected === option ? '当前已锁定' : '点击作为当前解法'}</p>
          </button>
        ))}
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>本轮关键线索</strong>
        <p>{current.correct}</p>
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>当前反馈</strong>
        <p>{worldMeta.feedback}</p>
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>回流提示</strong>
        <p>完成本轮后会统一回到任务流第 3 关复盘，把概念判断收回来。</p>
      </div>

      {showResult ? (
        <div className="prototype-stage-card top-gap">
          <strong>实验结果</strong>
          <p>已完成 {solvedRounds.length}/{rounds.length} 回合，当前课次的核心概念路径已经全部点亮。</p>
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
