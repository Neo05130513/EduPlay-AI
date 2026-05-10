import { useMemo, useState } from 'react';

interface CampSupplyGameProps {
  onComplete: () => void;
}

interface SupplyLevel {
  name: string;
  stageTitle: string;
  stageTip: string;
  lamp: string;
  target: string;
  hint: string;
  need: number;
  items: Array<{ value: number; label: string; emoji: string }>;
}

const levels: SupplyLevel[] = [
  {
    name: '工坊关',
    stageTitle: '给工坊送木头',
    stageTip: '工坊快要开工了，先把缺的木头送过去。',
    lamp: '🪵',
    target: '工坊木材箱',
    hint: '需要 5 份木头才能开工',
    need: 5,
    items: [
      { value: 1, label: '1根木头', emoji: '🪵' },
      { value: 2, label: '2根木头', emoji: '🪵' },
      { value: 3, label: '3根木头', emoji: '🪵' },
    ],
  },
  {
    name: '厨房关',
    stageTitle: '给厨房送苹果',
    stageTip: '厨房正在准备点心，苹果还不够。',
    lamp: '🍎',
    target: '厨房苹果篮',
    hint: '需要 8 个苹果才能开锅',
    need: 8,
    items: [
      { value: 1, label: '1个苹果', emoji: '🍎' },
      { value: 2, label: '2个苹果', emoji: '🍎' },
      { value: 4, label: '4个苹果', emoji: '🍎' },
    ],
  },
  {
    name: '灯会关',
    stageTitle: '给灯会送灯笼',
    stageTip: '晚上的灯会还差一些灯笼。',
    lamp: '🏮',
    target: '灯会物资架',
    hint: '需要 10 个灯笼才能点亮',
    need: 10,
    items: [
      { value: 2, label: '2个灯笼', emoji: '🏮' },
      { value: 3, label: '3个灯笼', emoji: '🏮' },
      { value: 5, label: '5个灯笼', emoji: '🏮' },
    ],
  },
  {
    name: '综合关',
    stageTitle: '完整营地补给',
    stageTip: '最后把篝火晚会缺的资源补齐。',
    lamp: '🔥',
    target: '晚会补给箱',
    hint: '需要 12 份补给才能开始',
    need: 12,
    items: [
      { value: 3, label: '3份补给', emoji: '🎒' },
      { value: 4, label: '4份补给', emoji: '🎒' },
      { value: 5, label: '5份补给', emoji: '🎒' },
    ],
  },
];

export function CampSupplyGame({ onComplete }: CampSupplyGameProps) {
  const [levelIndex, setLevelIndex] = useState(0);
  const [total, setTotal] = useState(0);
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [toast, setToast] = useState('先看看还差多少，再把资源送过去。');

  const level = levels[levelIndex];
  const diff = level.need - total;
  const statusText = diff === 0 ? '刚刚好' : diff > 0 ? `还差${diff}` : `多了${Math.abs(diff)}`;
  const fillWidth = Math.min(100, Math.round((total / level.need) * 100));

  const resultCards = useMemo(
    () => [
      { value: String(total), label: '已送资源' },
      { value: String(level.need), label: '需要数量' },
      { value: String(Math.abs(diff)), label: diff === 0 ? '相差0' : diff > 0 ? '还差多少' : '多了多少' },
    ],
    [diff, level.need, total]
  );

  const addSupply = (value: number) => {
    const next = total + value;
    setTotal(next);
    setShowResult(false);
    const nextDiff = level.need - next;
    setToast(nextDiff === 0 ? '刚刚好！' : nextDiff > 0 ? '还差一点。' : '多送了一些。');
  };

  const resetLevel = () => {
    setTotal(0);
    setShowResult(false);
    setToast('先看看还差多少，再把资源送过去。');
  };

  const showSupplyResult = () => {
    if (total === 0) {
      setToast('先送一些资源过去。');
      return;
    }
    setShowResult(true);
    setToast('结果出来啦。');
  };

  const passLevel = () => {
    if (total !== level.need) {
      setToast('这一关要把资源补到刚刚好才能过关。');
      return;
    }
    if (!completedLevels.includes(levelIndex)) {
      setCompletedLevels((prev) => [...prev, levelIndex]);
    }
    if (levelIndex === levels.length - 1) {
      onComplete();
      return;
    }
    const nextIndex = levelIndex + 1;
    setLevelIndex(nextIndex);
    setTotal(0);
    setShowResult(false);
    setToast('这关通过了，营地又恢复了一部分运转。');
  };

  return (
    <section className="supply-game">
      <section className="panel-card supply-hero">
        <div className="warehouse-topline">
          <span className="eyebrow">🌟 专属核心玩法</span>
          <span className="reward-pill">第 {levelIndex + 1} / 4 关</span>
        </div>
        <div className="warehouse-hero-main">
          <div>
            <h2>营地补给</h2>
            <p>帮营地把资源补到刚刚够用，不是在做加减题，而是在完成补给任务。</p>
          </div>
          <div className="warehouse-avatar">🦊</div>
        </div>
        <div className="measure-stats">
          <div className="warehouse-stat"><strong>{total}</strong><span>已送资源</span></div>
          <div className="warehouse-stat"><strong>{level.need}</strong><span>需要数量</span></div>
          <div className="warehouse-stat"><strong>{statusText}</strong><span>当前状态</span></div>
          <div className="warehouse-stat"><strong>{level.name}</strong><span>当前关卡</span></div>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>补给进度</h2>
          <span>{level.name}</span>
        </div>
        <div className="warehouse-track">
          {levels.map((entry, index) => {
            const cls = completedLevels.includes(index)
              ? 'track-pill done'
              : index === levelIndex
                ? 'track-pill active'
                : 'track-pill';
            return (
              <div key={entry.name} className={cls}>
                {index + 1}
              </div>
            );
          })}
        </div>
        <div className="warehouse-stage-card">
          <div className="warehouse-lamp">{level.lamp}</div>
          <div>
            <strong>{level.stageTitle}</strong>
            <p>{level.stageTip}</p>
          </div>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>伙伴提示</h2>
          <span>先看缺口</span>
        </div>
        <div className="resume-note">✨ {toast}</div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>补给堆</h2>
          <span>{level.name}</span>
        </div>
        <div className="measure-layout-grid">
          <div>
            <div className="warehouse-subtitle">可送资源</div>
            <div className="measure-piece-grid">
              {level.items.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="measure-piece"
                  onClick={() => addSupply(item.value)}
                >
                  <span className="warehouse-item-emoji">{item.emoji}</span>
                  <strong>{item.label}</strong>
                  <small>{item.value}份</small>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="warehouse-subtitle">目标区域</div>
            <div className="supply-target-box">
              <div className={`supply-need-card ${diff === 0 ? 'ok' : diff < 0 ? 'more' : ''}`}>
                <strong>{level.target}</strong>
                <span>{level.hint}</span>
              </div>
              <div className="supply-slots">
                {Array.from({ length: total }).map((_, index) => (
                  <span key={index}>{level.lamp}</span>
                ))}
              </div>
              <div className="measure-meter">
                <div className={`measure-fit-bar ${diff < 0 ? 'long' : ''}`} style={{ width: `${fillWidth}%` }} />
              </div>
            </div>
          </div>
        </div>

        <div className="action-row">
          <button type="button" className="secondary-btn" onClick={resetLevel}>
            重来
          </button>
          <button type="button" className="primary-btn" onClick={showSupplyResult}>
            查看结果
          </button>
        </div>
      </section>

      {showResult ? (
        <section className="panel-card">
          <div className="panel-head">
            <h2>补给结果</h2>
            <span>观察一下</span>
          </div>
          <div className="warehouse-result-grid">
            {resultCards.map((card) => (
              <div key={card.label} className="warehouse-result-card">
                <strong>{card.value}</strong>
                <span>{card.label}</span>
              </div>
            ))}
          </div>
          <div className={`resume-note ${diff === 0 ? 'success' : ''}`}>
            这次补给结果是“{diff === 0 ? '刚刚好' : diff > 0 ? '还差一些' : '多送了一些'}”。
            {diff === 0 ? '资源刚刚好，营地可以顺利运转。' : '再调整一下，补给会更合适。'}
          </div>
          <div className="action-row">
            <button type="button" className="secondary-btn" onClick={resetLevel}>
              再来一遍
            </button>
            <button type="button" className="primary-btn" onClick={passLevel}>
              {levelIndex === levels.length - 1 ? '完成营地补给，回到第3关复盘' : '确认过关，进入下一关'}
            </button>
          </div>
        </section>
      ) : null}
    </section>
  );
}
