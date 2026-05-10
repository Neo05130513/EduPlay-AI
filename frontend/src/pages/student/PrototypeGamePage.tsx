import type { LessonSummary, StudentGameResult } from '../../types/student';
import { buildExclusiveLessonGameMeta } from '../../data/exclusiveLessonGameMeta';
import { prototypeGameRegistry } from '../../data/prototypeGameRegistry';

interface PrototypeGamePageProps {
  lesson: LessonSummary;
  gameId: string;
  practiceFocus?: string;
  onBack: () => void;
  onComplete: (result?: StudentGameResult) => void;
}

export function PrototypeGamePage({ lesson, gameId, practiceFocus, onBack, onComplete }: PrototypeGamePageProps) {
  const resolvedGameId = gameId || lesson.prototypeGame || 'generic-task';
  const registryItem = prototypeGameRegistry[resolvedGameId];
  const meta = registryItem ?? {
    emoji: '🎮',
    title: lesson.prototypeLabel ?? '核心玩法',
    scene: '稳定任务容器',
    hint: '完成后会自动回到第 3 关复盘，继续完成本课闭环。',
    kind: 'generic' as const,
    completionLabel: '完成当前玩法，回到第3关复盘',
  };

  const RegisteredGame = registryItem?.component;
  const exclusiveMeta = buildExclusiveLessonGameMeta(lesson);
  const experienceLabel =
    meta.kind === 'exclusive' ? '专属核心玩法' : meta.kind === 'template' ? '课次专属玩法' : '稳定任务容器';
  const completionLabel = meta.kind === 'template'
    ? exclusiveMeta.completionLabel
    : meta.completionLabel ?? '完成当前玩法，回到第3关复盘';

  if (RegisteredGame) {
    return (
      <main className="student-shell">
        <section className="hero-panel hero-prototype">
          <span className="eyebrow">CORE GAME PLAYGROUND</span>
          <div className="prototype-badge">{meta.emoji}</div>
          <h1>{meta.title}</h1>
          <p>
            当前课次：{lesson.lessonTitle} · {practiceFocus ? `专项复练：${practiceFocus}` : meta.kind === 'template' ? exclusiveMeta.scene : '你正在进行第 2 关核心闯关'}
          </p>
          <div className="summary-path-row hero-stats-row prototype-meta-row">
            <span className="summary-step done">🎮 {experienceLabel}</span>
            <span className="summary-step done">🧩 {lesson.playTemplate ?? resolvedGameId}</span>
            <span className="summary-step">🔁 完成后自动回到第 3 关复盘</span>
          </div>
        </section>

        <section className="panel-card prototype-intro-card">
          <div className="panel-head compact">
            <h2>本关任务说明</h2>
            <span>{meta.scene}</span>
          </div>
          <div className="prototype-stage-card">
            <strong>当前目标</strong>
            <p>{lesson.taskStages[1]?.goal ?? '完成本课核心闯关任务'}</p>
          </div>
          <div className="prototype-stage-card top-gap">
            <strong>完成后你会回到</strong>
            <p>{lesson.reviewHint ?? meta.hint}</p>
          </div>
          <div className="action-row prototype-top-actions">
            <button type="button" className="secondary-btn" onClick={onBack}>
              返回任务页
            </button>
          </div>
        </section>

        <RegisteredGame lesson={lesson} practiceFocus={practiceFocus} onComplete={onComplete} />

        <section className="panel-card prototype-return-card">
          <div className="panel-head compact">
            <h2>完成后流程</h2>
            <span>本轮玩法结束时</span>
          </div>
          <div className="prototype-stage-card">
            <strong>{completionLabel}</strong>
            <p>系统会自动标记第 2 关完成，并把你带回任务流的第 3 关复盘加固。</p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="student-shell">
      <section className="hero-panel hero-prototype">
        <span className="eyebrow">CORE GAME PLAYGROUND</span>
        <div className="prototype-badge">{meta.emoji}</div>
        <h1>{meta.title}</h1>
        <p>
          当前课次：{lesson.lessonTitle} · {meta.kind === 'template' ? exclusiveMeta.scene : '你正在进行第 2 关核心闯关'}
        </p>
        <div className="summary-path-row hero-stats-row prototype-meta-row">
          <span className="summary-step done">🎮 {experienceLabel}</span>
          <span className="summary-step done">🧩 {lesson.playTemplate ?? resolvedGameId}</span>
          <span className="summary-step">🔁 完成后自动回到第 3 关复盘</span>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>核心任务容器</h2>
          <span>{meta.scene}</span>
        </div>

        <div className="prototype-stage-card">
          <strong>这节课已经接入可完成的核心任务。</strong>
          <p>当还没有命中专属或更细分的模板玩法时，会先用稳定任务容器把第 2 关完整接住，保证学习流程不断链。</p>
        </div>

        <div className="prototype-stage-card top-gap">
          <strong>当前关卡目标</strong>
          <p>{lesson.taskStages[1]?.goal ?? '完成本课核心闯关任务'}</p>
        </div>

        <div className="prototype-stage-card top-gap">
          <strong>完成后回流</strong>
          <p>{lesson.reviewHint ?? meta.hint}</p>
        </div>

        <div className="action-row">
          <button type="button" className="secondary-btn" onClick={onBack}>
            返回任务页
          </button>
          <button type="button" className="primary-btn" onClick={() => onComplete()}>
            {completionLabel}
          </button>
        </div>
      </section>
    </main>
  );
}
