import { useMemo, useState } from 'react';
import { buildExclusiveLessonGameMeta } from '../../data/exclusiveLessonGameMeta';
import type { LessonSummary } from '../../types/student';

interface LanguageQuestGameProps {
  lesson: LessonSummary;
  mode: 'read' | 'match' | 'qa';
  onComplete: () => void;
}

function getAgeBand(grade: string) {
  if (grade.includes('一年级') || grade.includes('二年级')) return 'lower';
  if (grade.includes('三年级') || grade.includes('四年级')) return 'middle';
  return 'upper';
}

export function LanguageQuestGame({ lesson, mode, onComplete }: LanguageQuestGameProps) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [toast, setToast] = useState('文本任务已展开，先抓住这一轮最关键的线索。');
  const [completedRounds, setCompletedRounds] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);

  const ageBand = getAgeBand(lesson.grade);
  const exclusiveMeta = buildExclusiveLessonGameMeta(lesson);
  const worldMeta =
    ageBand === 'lower'
      ? { title: exclusiveMeta.worldTitle, reward: exclusiveMeta.reward, tone: exclusiveMeta.tone }
      : ageBand === 'middle'
        ? { title: exclusiveMeta.worldTitle, reward: exclusiveMeta.reward, tone: exclusiveMeta.tone }
        : { title: exclusiveMeta.worldTitle, reward: exclusiveMeta.reward, tone: exclusiveMeta.tone };

  const rounds = useMemo(() => {
    const base = lesson.learningGoals.length > 0 ? lesson.learningGoals : [`理解《${lesson.lessonTitle}》重点内容`];
    return base.slice(0, 3).map((goal, index) => ({
      title: `${lesson.lessonTitle} · 第${index + 1}轮`,
      stageName: index === 0 ? '线索探测' : index === 1 ? '核心判断' : '结果回收',
      prompt:
        mode === 'read'
          ? `朗读提示：围绕“${goal}”选择最适合的朗读策略。`
          : mode === 'match'
            ? `词句匹配：围绕“${goal}”找到最贴合的理解线索。`
            : `阅读问答：围绕“${goal}”选出最合理的回答方向。`,
      correct: mode === 'read' ? '抓关键词再读' : mode === 'match' ? '结合上下文匹配' : '先回到文本证据',
      options:
        mode === 'read'
          ? ['抓关键词再读', '跳过关键词直接读', '只看插图不看文字']
          : mode === 'match'
            ? ['结合上下文匹配', '只看字面随便连', '只挑最长的句子']
            : ['先回到文本证据', '只凭感觉作答', '挑最热闹的选项'],
      reward: index === 0 ? worldMeta.reward : index === 1 ? '点亮下一段文本路径' : '生成本轮理解回顾',
    }));
  }, [lesson.learningGoals, lesson.lessonTitle, mode, worldMeta.reward]);

  const currentRound = rounds[step] ?? rounds[0];

  const submitRound = () => {
    if (!selected) {
      setToast('先选一个你认为最合适的答案。');
      return;
    }
    if (selected !== currentRound.correct) {
      setToast('这条路径不够稳，回到文本目标再判断一次。');
      return;
    }
    const updated = [...completedRounds, currentRound.stageName];
    setCompletedRounds(updated);
    if (step === rounds.length - 1) {
      setShowResult(true);
      setToast('文本任务已完成收束，可以回到任务流进入复盘阶段。');
      return;
    }
    setStep((prev) => prev + 1);
    setSelected(null);
    setToast(`已完成「${currentRound.stageName}」，进入下一轮文本任务。`);
  };

  const modeTitle = mode === 'read' ? '朗读闯关' : mode === 'match' ? '词句配对' : '阅读问答';

  return (
    <section className="panel-card template-game-shell">
      <div className="panel-head">
        <div>
          <span className="eyebrow">🧩 模板承接玩法</span>
          <span className="eyebrow">{exclusiveMeta.badge}</span>
          <h2>{worldMeta.title}</h2>
        </div>
        <span>{lesson.grade}{lesson.term} · {exclusiveMeta.scene} · {modeTitle}</span>
      </div>

      <div className="lesson-list dashboard-lesson-list top-gap">
        <div className="lesson-card">
          <small>当前环节</small>
          <strong>{currentRound.stageName}</strong>
          <p>{currentRound.title}</p>
        </div>
        <div className="lesson-card">
          <small>轮次进度</small>
          <strong>{completedRounds.length}/{rounds.length}</strong>
          <p>{worldMeta.tone}</p>
        </div>
        <div className="lesson-card">
          <small>本轮奖励</small>
          <strong>{currentRound.reward}</strong>
          <p>完成后进入任务流第 3 关复盘</p>
        </div>
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>{currentRound.title}</strong>
        <p>{currentRound.prompt}</p>
      </div>

      <div className="tag-row dashboard-tag-row top-gap">
        {lesson.tags.map((tag) => (
          <span key={tag} className="tag-pill">{tag}</span>
        ))}
      </div>

      <div className="lesson-list dashboard-lesson-list top-gap">
        {currentRound.options.map((option) => (
          <button
            key={option}
            type="button"
            className={`lesson-card ${selected === option ? 'active-card' : ''}`}
            onClick={() => setSelected(option)}
          >
            <strong>{option}</strong>
            <p>{selected === option ? '已锁定为本轮答案' : '点击作为本轮答案'}</p>
          </button>
        ))}
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>本轮目标</strong>
        <p>{currentRound.correct}</p>
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>回流提示</strong>
        <p>{exclusiveMeta.feedback}</p>
      </div>

      {showResult ? (
        <div className="prototype-stage-card top-gap">
          <strong>闯关结果</strong>
          <p>已完成 {completedRounds.length}/{rounds.length} 轮文本任务，当前可以把理解结果带回任务流复盘。</p>
        </div>
      ) : null}

      <div className="resume-note top-gap">✨ {toast}</div>

      <div className="action-row top-gap">
        {showResult ? (
          <button type="button" className="primary-btn" onClick={onComplete}>
            {exclusiveMeta.completionLabel}
          </button>
        ) : (
          <button type="button" className="primary-btn" onClick={submitRound}>
            锁定并进入下一轮
          </button>
        )}
      </div>
    </section>
  );
}
