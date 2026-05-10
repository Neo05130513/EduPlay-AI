import { useMemo, useState } from 'react';

interface MeasureLayoutGameProps {
  onComplete: () => void;
}

interface MeasureLevel {
  name: string;
  stageTitle: string;
  stageTip: string;
  lamp: string;
  target: string;
  hint: string;
  need: number;
  options: Array<{ value: number; label: string; emoji: string }>;
}

const levels: MeasureLevel[] = [
  {
    name: '地垫关',
    stageTitle: '铺地垫',
    stageTip: '给小屋入口铺一块刚刚好的地垫。',
    lamp: '🪟',
    target: '门口空位',
    hint: '需要一块不短不长的地垫',
    need: 60,
    options: [
      { value: 40, label: '40厘米', emoji: '🟧' },
      { value: 60, label: '60厘米', emoji: '🟨' },
      { value: 80, label: '80厘米', emoji: '🟫' },
    ],
  },
  {
    name: '窗帘关',
    stageTitle: '挂窗帘',
    stageTip: '给窗户换一条刚刚好的窗帘。',
    lamp: '🪟',
    target: '窗户高度',
    hint: '太短遮不住，太长会拖下来',
    need: 100,
    options: [
      { value: 60, label: '60厘米', emoji: '🧵' },
      { value: 100, label: '1米', emoji: '🪡' },
      { value: 140, label: '140厘米', emoji: '🧶' },
    ],
  },
  {
    name: '小桥关',
    stageTitle: '修小桥',
    stageTip: '选一块正好的桥板，把路接通。',
    lamp: '🌉',
    target: '小桥缺口',
    hint: '桥板要正好跨过去',
    need: 120,
    options: [
      { value: 90, label: '90厘米', emoji: '🪵' },
      { value: 120, label: '120厘米', emoji: '🪵' },
      { value: 150, label: '150厘米', emoji: '🪵' },
    ],
  },
  {
    name: '整屋关',
    stageTitle: '完整布置',
    stageTip: '最后帮小屋挑一条刚好合适的长桌布。',
    lamp: '🏡',
    target: '长桌长度',
    hint: '这次要自己判断哪条最合适',
    need: 200,
    options: [
      { value: 100, label: '1米', emoji: '🧺' },
      { value: 200, label: '2米', emoji: '🧺' },
      { value: 300, label: '3米', emoji: '🧺' },
    ],
  },
];

function formatLength(value: number) {
  return value >= 100 && value % 100 === 0 ? `${value / 100}米` : `${value}厘米`;
}

function fitText(value: number, need: number) {
  if (value === need) return '刚刚好';
  return value < need ? '太短' : '太长';
}

export function MeasureLayoutGame({ onComplete }: MeasureLayoutGameProps) {
  const [levelIndex, setLevelIndex] = useState(0);
  const [selectedValue, setSelectedValue] = useState<number | null>(null);
  const [placedValue, setPlacedValue] = useState<number | null>(null);
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [toast, setToast] = useState('先看看需要多长，再把合适的材料放到目标位置。');

  const level = levels[levelIndex];
  const fitStatus = placedValue === null ? '未选择' : fitText(placedValue, level.need);
  const progressWidth = placedValue === null ? 0 : Math.min(100, Math.round((placedValue / level.need) * 100));
  const delta = placedValue === null ? 0 : Math.abs(placedValue - level.need);
  const fitClass = placedValue === null ? '' : placedValue < level.need ? 'short' : placedValue > level.need ? 'long' : 'perfect';

  const resultCards = useMemo(
    () => [
      { value: placedValue ? formatLength(placedValue) : '-', label: '你选的材料' },
      { value: formatLength(level.need), label: '目标长度' },
      { value: delta === 0 ? '0' : formatLength(delta), label: '相差长度' },
    ],
    [delta, level.need, placedValue]
  );

  const resetLevel = () => {
    setSelectedValue(null);
    setPlacedValue(null);
    setShowResult(false);
    setToast('先看看需要多长，再把合适的材料放到目标位置。');
  };

  const placeMaterial = (value: number) => {
    setPlacedValue(value);
    const status = fitText(value, level.need);
    setToast(
      value === level.need
        ? '刚刚好！这个长度正适合这里。'
        : value < level.need
          ? '短了一点，空间还露着。'
          : '有点太长啦，边缘超出来了。'
    );
    setSelectedValue(value);
    setShowResult(false);
    return status;
  };

  const showLevelResult = () => {
    if (placedValue === null) {
      setToast('先选一块材料放进去。');
      return;
    }
    setShowResult(true);
    setToast('结果出来啦。');
  };

  const passLevel = () => {
    if (placedValue !== level.need) {
      setToast('这一关要找到刚刚好的长度才能过关。');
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
    setSelectedValue(null);
    setPlacedValue(null);
    setShowResult(false);
    setToast('这关通过了，小屋又修好了一部分。');
  };

  return (
    <section className="measure-game">
      <section className="panel-card measure-hero">
        <div className="warehouse-topline">
          <span className="eyebrow">🌟 专属核心玩法</span>
          <span className="reward-pill">第 {levelIndex + 1} / 4 关</span>
        </div>
        <div className="warehouse-hero-main">
          <div>
            <h2>小屋测量布置</h2>
            <p>帮小星狸把营地小屋布置得刚刚好，不是答题，是把空间修好。</p>
          </div>
          <div className="warehouse-avatar">🦊</div>
        </div>
        <div className="measure-stats">
          <div className="warehouse-stat"><strong>{placedValue ? '1/1' : '0/1'}</strong><span>已完成</span></div>
          <div className="warehouse-stat"><strong>{placedValue ? '已布置' : '待布置'}</strong><span>状态</span></div>
          <div className="warehouse-stat"><strong>{fitStatus}</strong><span>匹配度</span></div>
          <div className="warehouse-stat"><strong>{level.name}</strong><span>当前关卡</span></div>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>布置进度</h2>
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
          <span>找“刚刚好”</span>
        </div>
        <div className="resume-note">✨ {toast}</div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>可选材料</h2>
          <span>{level.hint}</span>
        </div>
        <div className="measure-options-grid">
          {level.options.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`measure-option ${selectedValue === option.value ? 'active' : ''} ${placedValue === option.value ? 'placed' : ''}`}
              onClick={() => setSelectedValue(option.value)}
            >
              <span className="warehouse-item-emoji">{option.emoji}</span>
              <strong>{option.label}</strong>
              <small>{formatLength(option.value)}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>布置区域</h2>
          <span>{level.target}</span>
        </div>
        <div className="measure-layout-grid">
          <div>
            <div className="warehouse-subtitle">材料卡</div>
            <div className="measure-piece-grid">
              {level.options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`measure-piece ${selectedValue === option.value ? 'active' : ''}`}
                  onClick={() => setSelectedValue(option.value)}
                >
                  <span className="warehouse-item-emoji">{option.emoji}</span>
                  <strong>{option.label}</strong>
                  <small>{formatLength(option.value)}</small>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="warehouse-subtitle">目标位置</div>
            <button
              type="button"
              className="measure-target"
              onClick={() => selectedValue !== null && placeMaterial(selectedValue)}
            >
              <div>
                <div className="measure-target-label">{level.target}</div>
                <div className="measure-target-hint">{level.hint}</div>
              </div>
              <div className="measure-piece-box">
                {placedValue !== null ? (
                  <div className="warehouse-result-card compact">
                    <strong>{formatLength(placedValue)}</strong>
                    <span>{fitText(placedValue, level.need)}</span>
                  </div>
                ) : null}
              </div>
              <div className="measure-meter">
                <div className={`measure-fit-bar ${fitClass}`} style={{ width: `${progressWidth}%` }} />
              </div>
            </button>
          </div>
        </div>

        <div className="action-row">
          <button type="button" className="secondary-btn" onClick={resetLevel}>
            重来
          </button>
          <button type="button" className="primary-btn" onClick={showLevelResult}>
            查看结果
          </button>
        </div>
      </section>

      {showResult ? (
        <section className="panel-card">
          <div className="panel-head">
            <h2>布置结果</h2>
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
          <div className={`resume-note ${placedValue === level.need ? 'success' : ''}`}>
            这次布置结果是“{placedValue === null ? '未放置' : fitText(placedValue, level.need)}”。
            {placedValue === level.need ? '空间被刚好填满，小屋更舒服了。' : '再换一块更合适的材料，空间会更整齐。'}
          </div>
          <div className="action-row">
            <button type="button" className="secondary-btn" onClick={resetLevel}>
              再来一遍
            </button>
            <button type="button" className="primary-btn" onClick={passLevel}>
              {levelIndex === levels.length - 1 ? '完成测量布置，回到第3关复盘' : '确认过关，进入下一关'}
            </button>
          </div>
        </section>
      ) : null}
    </section>
  );
}
