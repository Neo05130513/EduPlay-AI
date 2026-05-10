import { useMemo, useState } from 'react';
import { buildExclusiveLessonGameMeta } from '../../data/exclusiveLessonGameMeta';
import type { LessonSummary } from '../../types/student';

interface ExpressionStudioGameProps {
  lesson: LessonSummary;
  onComplete: () => void;
}

function getAgeBand(grade: string) {
  if (grade.includes('一年级') || grade.includes('二年级')) return 'lower';
  if (grade.includes('三年级') || grade.includes('四年级')) return 'middle';
  return 'upper';
}

export function ExpressionStudioGame({ lesson, onComplete }: ExpressionStudioGameProps) {
  const [selectedIdeas, setSelectedIdeas] = useState<string[]>([]);
  const [toast, setToast] = useState('先选出你想放进表达里的关键素材。');
  const [showResult, setShowResult] = useState(false);

  const ageBand = getAgeBand(lesson.grade);
  const exclusiveMeta = buildExclusiveLessonGameMeta(lesson);
  const worldMeta =
    ageBand === 'lower'
      ? {
          title: exclusiveMeta.worldTitle,
          intro: exclusiveMeta.tone,
          reward: exclusiveMeta.reward,
          target: '选满 3 张贴纸素材，拼出一个完整小故事。',
          feedback: exclusiveMeta.feedback,
        }
      : ageBand === 'middle'
        ? {
            title: exclusiveMeta.worldTitle,
            intro: exclusiveMeta.tone,
            reward: exclusiveMeta.reward,
            target: '选满 3 张关键素材，让表达有顺序、有画面。',
            feedback: exclusiveMeta.feedback,
          }
        : {
            title: exclusiveMeta.worldTitle,
            intro: exclusiveMeta.tone,
            reward: exclusiveMeta.reward,
            target: '选满 3 张高质量素材卡，让表达更完整、更有观点。',
            feedback: exclusiveMeta.feedback,
          };

  const ideaCards = useMemo(
    () => [
      `主题：${lesson.lessonTitle}`,
      ...(lesson.learningGoals.slice(0, 2).map((goal) => `目标：${goal}`) || []),
      ...(lesson.tags.slice(0, 2).map((tag) => `线索：${tag}`) || []),
      ageBand === 'lower' ? '加入一个好玩的画面' : ageBand === 'middle' ? '加入一个关键场景' : '加入一个有说服力的细节',
      ageBand === 'lower' ? '加入一句真实心情' : ageBand === 'middle' ? '加入一句人物感受' : '加入一句观点表达',
    ].slice(0, 6),
    [ageBand, lesson.learningGoals, lesson.lessonTitle, lesson.tags]
  );

  const toggleIdea = (idea: string) => {
    setSelectedIdeas((prev) =>
      prev.includes(idea) ? prev.filter((item) => item !== idea) : [...prev, idea]
    );
  };

  const completeWorkshop = () => {
    if (selectedIdeas.length < 3) {
      setToast('至少选 3 张素材卡，表达才会更完整。');
      return;
    }
    setShowResult(true);
    setToast('表达结构已经搭好，可以回到任务流进入复盘了。');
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
          <small>当前玩法</small>
          <strong>{worldMeta.title}</strong>
          <p>{worldMeta.intro}</p>
        </div>
        <div className="lesson-card">
          <small>进度</small>
          <strong>{selectedIdeas.length}/3</strong>
          <p>{worldMeta.target}</p>
        </div>
        <div className="lesson-card">
          <small>完成奖励</small>
          <strong>{worldMeta.reward}</strong>
          <p>{worldMeta.feedback}</p>
        </div>
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>表达任务启动</strong>
        <p>{worldMeta.intro}</p>
      </div>

      <div className="lesson-list dashboard-lesson-list top-gap">
        {ideaCards.map((idea) => (
          <button
            key={idea}
            type="button"
            className={`lesson-card ${selectedIdeas.includes(idea) ? 'active-card' : ''}`}
            onClick={() => toggleIdea(idea)}
          >
            <strong>{idea}</strong>
            <p>{selectedIdeas.includes(idea) ? '已加入当前表达卡组' : '点击加入当前表达卡组'}</p>
          </button>
        ))}
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>已选素材</strong>
        <p>{selectedIdeas.length > 0 ? selectedIdeas.join(' / ') : '还没有选择素材卡。'}</p>
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>工坊目标</strong>
        <p>{worldMeta.target}</p>
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>回流提示</strong>
        <p>完成本轮后会统一回到任务流第 3 关复盘，把表达结果收回来。</p>
      </div>

      {showResult ? (
        <div className="prototype-stage-card top-gap">
          <strong>工坊结果</strong>
          <p>本次已锁定 {selectedIdeas.length} 张素材卡，当前表达结构已经可以作为复盘或输出的基础。</p>
        </div>
      ) : null}

      <div className="resume-note top-gap">✨ {toast}</div>
      <div className="action-row top-gap">
        {showResult ? (
          <button type="button" className="primary-btn" onClick={onComplete}>
            {exclusiveMeta.completionLabel}
          </button>
        ) : (
          <button type="button" className="primary-btn" onClick={completeWorkshop}>
            锁定表达结构
          </button>
        )}
      </div>
    </section>
  );
}
