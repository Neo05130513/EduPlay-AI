import { useMemo, useState } from 'react';
import { buildLessonGameBlueprint } from '../../data/lessonGameBlueprint';
import type { LessonGameChoice, LessonGameLevel } from '../../data/lessonGameBlueprint';
import type { LessonSummary, StudentGameResult } from '../../types/student';

interface LessonAdventureGameProps {
  lesson: LessonSummary;
  practiceFocus?: string;
  onComplete: (result?: StudentGameResult) => void;
}

function getRank(score: number, maxScore: number) {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio >= 0.9) return '三星掌握';
  if (ratio >= 0.7) return '二星通关';
  return '一星完成';
}

function getMechanicCopy(mechanic: LessonGameLevel['mechanic']) {
  const copy = {
    evidence: {
      title: '先找证据',
      intro: '读课本线索，点亮能证明答案的关键词。',
    },
    combo: {
      title: '再打连击',
      intro: '按顺序点亮步骤，连起来才算真正掌握。',
    },
    sort: {
      title: '先定规则',
      intro: '看清分类或判断标准，不要被易错项带偏。',
    },
    build: {
      title: '搭建成果',
      intro: '把素材、顺序和理由拼成能说出口的学习成果。',
    },
    route: {
      title: '规划路线',
      intro: '从课本线索出发，走完观察、操作、复盘路线。',
    },
  };
  return copy[mechanic];
}

function buildDisplaySlots(level: LessonGameLevel) {
  if (level.mechanic !== 'combo' || level.activity.actionSlots.length < 3) {
    return level.activity.actionSlots;
  }

  const [first, second, ...rest] = level.activity.actionSlots;
  return [rest[rest.length - 1], first, ...rest.slice(0, -1), second].filter(Boolean);
}

function LessonActivityBoard({
  level,
  activatedSlots,
  activatedLines,
  evidenceMatches,
  onToggleSlot,
  onToggleLine,
  onEvidenceMatch,
}: {
  level: LessonGameLevel;
  activatedSlots: string[];
  activatedLines: string[];
  evidenceMatches: Record<string, string>;
  onToggleSlot: (slot: string) => void;
  onToggleLine: (line: string) => void;
  onEvidenceMatch: (focus: string, line: string) => void;
}) {
  const copy = getMechanicCopy(level.mechanic);
  const isCombo = level.mechanic === 'combo';
  const isEvidence = level.mechanic === 'evidence';
  const displaySlots = buildDisplaySlots(level);
  const matchedLineSet = new Set(Object.values(evidenceMatches));

  return (
    <div className={`lesson-activity-board ${level.mechanic}`}>
      <div className="lesson-source-card">
        <span className="eyebrow">{copy.title}</span>
        <strong>{level.activity.sourceTitle}</strong>
        <p>{copy.intro}</p>
        <div className="lesson-source-lines">
          {level.activity.sourceLines.map((line, index) => (
            <button
              type="button"
              key={line}
              className={`${activatedLines.includes(line) ? 'active' : ''} ${matchedLineSet.has(line) ? 'matched' : ''}`}
              onClick={() => onToggleLine(line)}
            >
              <small>线索 {index + 1}</small>
              <span>{line}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="lesson-focus-panel">
        <strong>{level.activity.actionTitle}</strong>
        <div className="lesson-focus-chips">
          {level.activity.focusItems.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
        {isEvidence ? (
          <div className="lesson-evidence-match">
            {level.activity.focusItems.slice(0, 3).map((focus) => (
              <div key={focus} className="evidence-match-row">
                <strong>{focus}</strong>
                <div>
                  {level.activity.sourceLines.map((line, index) => (
                    <button
                      type="button"
                      key={`${focus}-${line}`}
                      className={evidenceMatches[focus] === line ? 'active' : ''}
                      onClick={() => onEvidenceMatch(focus, line)}
                    >
                      线索 {index + 1}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}
        {isCombo ? (
          <div className="lesson-combo-sequence">
            {level.activity.actionSlots.map((slot, index) => (
              <span key={`${slot}-sequence`} className={activatedSlots[index] === slot ? 'active' : ''}>
                <small>{index + 1}</small>
                {activatedSlots[index] ?? '待接入步骤'}
              </span>
            ))}
          </div>
        ) : null}
        <div className="lesson-action-track">
          {displaySlots.map((slot, index) => {
            const correctIndex = level.activity.actionSlots.indexOf(slot);
            return (
            <button
              type="button"
              key={`${slot}-${index}`}
              className={activatedSlots.includes(slot) ? 'active' : ''}
              disabled={isCombo && activatedSlots.includes(slot)}
              onClick={() => onToggleSlot(slot)}
            >
              <small>
                {isCombo ? `步骤卡 ${correctIndex + 1}` : String(index + 1).padStart(2, '0')}
              </small>
              <span>{slot}</span>
            </button>
            );
          })}
        </div>
        <div className="lesson-trap-grid">
          {level.activity.trapItems.slice(0, 3).map((trap) => (
            <span key={trap}>{trap}</span>
          ))}
        </div>
        <p className="lesson-trap-hint">易错警报：{level.activity.trapHint}</p>
        <p className="lesson-output-goal">
          {isEvidence ? '先点亮课本线索，再做判断。' : ''}通关要说清：{level.activity.outputGoal}
        </p>
      </div>
    </div>
  );
}

export function LessonAdventureGame({ lesson, practiceFocus, onComplete }: LessonAdventureGameProps) {
  const blueprint = useMemo(() => buildLessonGameBlueprint(lesson), [lesson]);
  const gameLevels = useMemo(() => {
    if (!practiceFocus) return blueprint.levels;
    const matched = blueprint.levels.filter((level) =>
      level.knowledgePoint.includes(practiceFocus)
      || level.activity.trapItems.some((trap) => trap.includes(practiceFocus) || practiceFocus.includes(trap))
      || level.activity.focusItems.some((item) => practiceFocus.includes(item) || item.includes(practiceFocus))
    );
    return (matched.length > 0 ? matched : blueprint.levels).slice(0, 3);
  }, [blueprint.levels, practiceFocus]);
  const [levelIndex, setLevelIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<LessonGameChoice | null>(null);
  const [score, setScore] = useState(0);
  const [energy, setEnergy] = useState(3);
  const [combo, setCombo] = useState(0);
  const [masteredLevelIds, setMasteredLevelIds] = useState<string[]>([]);
  const [knowledgeBadges, setKnowledgeBadges] = useState<string[]>([]);
  const [activatedSlots, setActivatedSlots] = useState<string[]>([]);
  const [activatedLines, setActivatedLines] = useState<string[]>([]);
  const [evidenceMatches, setEvidenceMatches] = useState<Record<string, string>>({});
  const [mistakeTraps, setMistakeTraps] = useState<string[]>([]);
  const [comboBest, setComboBest] = useState(0);
  const [toast, setToast] = useState('专属关卡已生成，先观察这一关要用到的课本知识。');
  const [isComplete, setIsComplete] = useState(false);

  const currentLevel = gameLevels[levelIndex];
  const progressPercent = Math.round((masteredLevelIds.length / gameLevels.length) * 100);
  const maxScore = gameLevels.length * 120;
  const rank = getRank(score, maxScore);
  const hasEnoughActivity =
    currentLevel.mechanic === 'evidence'
      ? Object.keys(evidenceMatches).length >= Math.min(2, currentLevel.activity.focusItems.length)
      : activatedSlots.length >= Math.min(2, currentLevel.activity.actionSlots.length);

  const choose = (choice: LessonGameChoice) => {
    if (isComplete) return;
    if (energy === 0 && !choice.correct) return;
    if (!hasEnoughActivity) {
      setToast(
        currentLevel.mechanic === 'evidence'
          ? '先完成至少 2 组“关键词/观点 - 课本线索”配对，再做判断。'
          : '先点亮至少 2 个课本操作槽，再做选择。这样不是猜答案，而是在用知识闯关。',
      );
      return;
    }
    setSelectedChoice(choice);
    if (choice.correct) {
      const nextCombo = combo + 1;
      const bonus = 100 + nextCombo * 20;
      setScore((prev) => prev + bonus);
      setCombo(nextCombo);
      setComboBest((prev) => Math.max(prev, nextCombo));
      setMasteredLevelIds((prev) => prev.includes(currentLevel.id) ? prev : [...prev, currentLevel.id]);
      setKnowledgeBadges((prev) =>
        prev.includes(currentLevel.knowledgePoint) ? prev : [...prev, currentLevel.knowledgePoint]
      );
      setToast(`${choice.feedback} 连击 +${nextCombo}，获得 ${bonus} 星能。`);
      return;
    }

    setEnergy((prev) => Math.max(prev - 1, 0));
    setCombo(0);
    setMistakeTraps((prev) => prev.includes(currentLevel.activity.trapHint) ? prev : [...prev, currentLevel.activity.trapHint]);
    setToast(choice.feedback);
  };

  const nextLevel = () => {
    if (!selectedChoice?.correct) {
      setToast('先选中真正能用上课本知识的操作，再进入下一关。');
      return;
    }

    if (levelIndex >= gameLevels.length - 1) {
      setIsComplete(true);
      setToast(practiceFocus ? '专项复练已经完成，可以把这次修正带回复盘。' : '所有专属关卡已经完成，可以把知识结果带回第 3 关复盘。');
      return;
    }

    setLevelIndex((prev) => prev + 1);
    setSelectedChoice(null);
    setActivatedSlots([]);
    setActivatedLines([]);
    setEvidenceMatches({});
    setToast('进入下一关，继续把课本知识变成游戏操作。');
  };

  const toggleSlot = (slot: string) => {
    const slotIndex = currentLevel.activity.actionSlots.indexOf(slot);
    if (currentLevel.mechanic === 'combo') {
      setActivatedSlots((prev) => {
        if (prev.includes(slot)) return prev;
        if (slotIndex !== prev.length) {
          setToast('连击关要按顺序点亮步骤，先把前面的步骤接上。');
          setCombo(0);
          setEnergy((current) => Math.max(current - 1, 0));
          setMistakeTraps((items) =>
            items.includes(currentLevel.activity.trapHint) ? items : [...items, currentLevel.activity.trapHint]
          );
          return prev;
        }
        setToast(`连击命中：${slot}`);
        return [...prev, slot];
      });
      return;
    }

    setActivatedSlots((prev) => prev.includes(slot) ? prev.filter((item) => item !== slot) : [...prev, slot]);
  };

  const toggleLine = (line: string) => {
    setActivatedLines((prev) => prev.includes(line) ? prev.filter((item) => item !== line) : [...prev, line]);
  };

  const matchEvidence = (focus: string, line: string) => {
    setEvidenceMatches((prev) => ({
      ...prev,
      [focus]: line,
    }));
    setActivatedLines((prev) => prev.includes(line) ? prev : [...prev, line]);
    setActivatedSlots((prev) => prev.includes(focus) ? prev : [...prev, focus]);
    setToast(`已把“${focus}”和课本线索配对。`);
  };

  const resetEnergy = () => {
    setEnergy(3);
    setToast('已补充能量。重新观察题目目标，再选择最贴合知识点的操作。');
  };

  const completeGame = () => {
    const practicePassed = Boolean(practiceFocus && rank !== '一星完成');
    onComplete({
      score,
      rank,
      completedAt: new Date().toISOString(),
      knowledgeBadges,
      mistakeTraps:
        practiceFocus && !practicePassed && !mistakeTraps.includes(practiceFocus)
          ? [practiceFocus, ...mistakeTraps]
          : mistakeTraps,
      repairedTraps: practicePassed && practiceFocus ? [practiceFocus] : [],
      energyLeft: energy,
      comboBest,
      levelCount: gameLevels.length,
    });
  };

  return (
    <section className="panel-card lesson-adventure-shell">
      <div className="lesson-adventure-top">
        <div>
          <span className="eyebrow">全课专属冒险</span>
          <h2>{practiceFocus ? `${lesson.lessonTitle} · 错因专项复练` : blueprint.title}</h2>
          <p>{practiceFocus ? `这次只练“${practiceFocus}”，用更短的 3 关把刚才的卡点修回来。` : blueprint.tone}</p>
        </div>
        <div className="lesson-adventure-score">
          <strong>{score}</strong>
          <span>星能</span>
        </div>
      </div>

      <div className="lesson-adventure-map top-gap">
        {gameLevels.map((level, index) => (
          <button
            type="button"
            key={level.id}
            className={`adventure-node ${index === levelIndex ? 'active' : ''} ${masteredLevelIds.includes(level.id) ? 'done' : ''}`}
            onClick={() => {
              if (index <= masteredLevelIds.length) {
                setLevelIndex(index);
                setSelectedChoice(null);
                setActivatedSlots([]);
                setActivatedLines([]);
                setEvidenceMatches({});
                setToast(`已切换到「${level.title}」。`);
              }
            }}
          >
            <span>{index + 1}</span>
          </button>
        ))}
      </div>

      <div className="lesson-adventure-progress top-gap">
        <span style={{ width: `${progressPercent}%` }} />
      </div>

      <div className="dashboard-grid-3 top-gap">
        <div className="warehouse-stat">
          <strong>{masteredLevelIds.length}/{gameLevels.length}</strong>
          <span>关卡进度</span>
        </div>
        <div className="warehouse-stat">
          <strong>{energy}</strong>
          <span>当前能量</span>
        </div>
        <div className="warehouse-stat">
          <strong>{combo}</strong>
          <span>连续命中</span>
        </div>
      </div>

      <div className="prototype-stage-card top-gap">
        <strong>{currentLevel.title} · {currentLevel.knowledgePoint}</strong>
        <p>{currentLevel.story}</p>
      </div>

      <div className="prototype-stage-card top-gap lesson-adventure-challenge">
        <strong>{blueprint.mission}</strong>
        <p>{currentLevel.challenge}</p>
      </div>

      <LessonActivityBoard
        level={currentLevel}
        activatedSlots={activatedSlots}
        activatedLines={activatedLines}
        evidenceMatches={evidenceMatches}
        onToggleSlot={toggleSlot}
        onToggleLine={toggleLine}
        onEvidenceMatch={matchEvidence}
      />

      <div className="lesson-list dashboard-lesson-list top-gap">
        {currentLevel.choices.map((choice) => (
          <button
            type="button"
            key={choice.id}
            className={`lesson-card adventure-choice ${selectedChoice?.id === choice.id ? 'active' : ''} ${selectedChoice?.id === choice.id && choice.correct ? 'correct' : ''} ${selectedChoice?.id === choice.id && !choice.correct ? 'wrong' : ''}`}
            onClick={() => choose(choice)}
            disabled={energy === 0 && !choice.correct}
          >
            <small>
              {selectedChoice?.id === choice.id ? (choice.correct ? '命中操作' : '需要修正') : '可选操作'}
            </small>
            <strong>{choice.label}</strong>
            <p>{selectedChoice?.id === choice.id ? choice.feedback : '点击后会立刻得到反馈。'}</p>
          </button>
        ))}
      </div>

      {energy === 0 && !selectedChoice?.correct ? (
        <div className="prototype-stage-card top-gap">
          <strong>能量耗尽</strong>
          <p>这说明当前知识点还没有用稳。补充能量后再试一次，系统不会直接跳过本关。</p>
          <div className="action-row top-gap">
            <button type="button" className="secondary-btn" onClick={resetEnergy}>
              补充能量再挑战
            </button>
          </div>
        </div>
      ) : null}

      <div className="resume-note top-gap">{toast}</div>

      {isComplete ? (
        <div className="prototype-stage-card top-gap">
          <strong>{rank}</strong>
          <p>你已经收集 {knowledgeBadges.length} 个知识徽章：{knowledgeBadges.join(' / ')}</p>
          <p>奖励：{blueprint.reward}</p>
        </div>
      ) : null}

      <div className="action-row top-gap">
        {isComplete ? (
          <button type="button" className="primary-btn" onClick={completeGame}>
            {blueprint.completionLabel}
          </button>
        ) : (
          <button type="button" className="primary-btn" onClick={nextLevel}>
            {levelIndex >= gameLevels.length - 1 ? '完成最后一关' : '进入下一关'}
          </button>
        )}
      </div>
    </section>
  );
}
