import { useMemo, useState } from 'react';

interface CampusGuideGameProps {
  onComplete: () => void;
}

interface CampusLevel {
  name: string;
  stageTitle: string;
  stageTip: string;
  lamp: string;
  goal: string;
  start: number;
  end: number;
  nodes: string[];
}

type Direction = '上' | '下' | '左' | '右';

const directions: Direction[] = ['上', '左', '右', '下'];

const levels: CampusLevel[] = [
  {
    name: '教室关',
    stageTitle: '带去教室',
    stageTip: '帮新同学从校门走到教室。',
    lamp: '🏫',
    goal: '教室',
    start: 0,
    end: 4,
    nodes: ['校门', '花坛', '图书角', '饮水处', '教室', '走廊', '操场', '医务室', '办公室'],
  },
  {
    name: '图书角关',
    stageTitle: '送去图书角',
    stageTip: '帮伙伴找到图书角。',
    lamp: '📚',
    goal: '图书角',
    start: 0,
    end: 2,
    nodes: ['校门', '花坛', '图书角', '饮水处', '教室', '走廊', '操场', '医务室', '办公室'],
  },
  {
    name: '操场关',
    stageTitle: '去操场',
    stageTip: '按位置关系把伙伴带去操场。',
    lamp: '🏃',
    goal: '操场',
    start: 4,
    end: 6,
    nodes: ['校门', '花坛', '图书角', '饮水处', '教室', '走廊', '操场', '医务室', '办公室'],
  },
  {
    name: '导览关',
    stageTitle: '完整导览',
    stageTip: '最后带伙伴去办公室。',
    lamp: '🧭',
    goal: '办公室',
    start: 2,
    end: 8,
    nodes: ['校门', '花坛', '图书角', '饮水处', '教室', '走廊', '操场', '医务室', '办公室'],
  },
];

function canMove(position: number, direction: Direction) {
  const row = Math.floor(position / 3);
  const col = position % 3;
  if (direction === '上') return row > 0;
  if (direction === '下') return row < 2;
  if (direction === '左') return col > 0;
  return col < 2;
}

function getNextPosition(position: number, direction: Direction) {
  if (direction === '上') return position - 3;
  if (direction === '下') return position + 3;
  if (direction === '左') return position - 1;
  return position + 1;
}

export function CampusGuideGame({ onComplete }: CampusGuideGameProps) {
  const [levelIndex, setLevelIndex] = useState(0);
  const [position, setPosition] = useState(levels[0].start);
  const [steps, setSteps] = useState(0);
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [toast, setToast] = useState('我们先看看目标地点在哪，再一步一步走过去。');

  const level = levels[levelIndex];
  const arrived = position === level.end;
  const currentNode = level.nodes[position];

  const resultCards = useMemo(
    () => [
      { value: currentNode, label: '你到达的位置' },
      { value: level.goal, label: '目标地点' },
      { value: String(steps), label: '总共走了几步' },
    ],
    [currentNode, level.goal, steps]
  );

  const resetLevel = () => {
    setPosition(level.start);
    setSteps(0);
    setShowResult(false);
    setToast('我们先看看目标地点在哪，再一步一步走过去。');
  };

  const move = (direction: Direction) => {
    if (!canMove(position, direction)) {
      setToast('这边走不通，我们换个方向。');
      return;
    }
    const nextPosition = getNextPosition(position, direction);
    setPosition(nextPosition);
    setSteps((prev) => prev + 1);
    setShowResult(false);
    setToast(nextPosition === level.end ? '我们到啦！先看看是不是正确地点。' : '继续走，看看下一步该往哪里去。');
  };

  const showGuideResult = () => {
    setShowResult(true);
    setToast('结果出来啦。');
  };

  const passLevel = () => {
    if (!arrived) {
      setToast('这一关要把伙伴带到正确地点才能过关。');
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
    setPosition(levels[nextIndex].start);
    setSteps(0);
    setShowResult(false);
    setToast('这关通过了，校园又点亮了一个区域。');
  };

  return (
    <section className="campus-game">
      <section className="panel-card campus-hero">
        <div className="warehouse-topline">
          <span className="eyebrow">🌟 专属核心玩法</span>
          <span className="reward-pill">第 {levelIndex + 1} / 4 关</span>
        </div>
        <div className="warehouse-hero-main">
          <div>
            <h2>校园小导游</h2>
            <p>带伙伴在校园里找到正确地点，不是在答方向题，而是在完成导览任务。</p>
          </div>
          <div className="warehouse-avatar">🦊</div>
        </div>
        <div className="measure-stats">
          <div className="warehouse-stat"><strong>{steps}</strong><span>已走步数</span></div>
          <div className="warehouse-stat"><strong>{currentNode}</strong><span>当前位置</span></div>
          <div className="warehouse-stat"><strong>{level.goal}</strong><span>目标地点</span></div>
          <div className="warehouse-stat"><strong>{level.name}</strong><span>当前关卡</span></div>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>导览进度</h2>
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
          <span>看清目标</span>
        </div>
        <div className="campus-helper-row">
          <div className="campus-avatar">✨</div>
          <div className="resume-note">{toast}</div>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>校园地图</h2>
          <span>{level.name}</span>
        </div>
        <div className="campus-map-grid">
          {level.nodes.map((node, index) => {
            const cls = index === position ? 'campus-node current' : index === level.end ? 'campus-node goal' : 'campus-node';
            return (
              <div key={node} className="campus-cell">
                <div className={cls}>
                  <strong>{node}</strong>
                  <span>{index === level.end ? '目标点' : index === position ? '你在这里' : '地点'}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="campus-nav-grid">
          {directions.map((direction) => (
            <button
              key={direction}
              type="button"
              className={`campus-dir-btn ${canMove(position, direction) ? '' : 'off'}`}
              onClick={() => canMove(position, direction) && move(direction)}
            >
              {direction}
            </button>
          ))}
        </div>

        <div className="action-row">
          <button type="button" className="secondary-btn" onClick={resetLevel}>
            重来
          </button>
          <button type="button" className="primary-btn" onClick={showGuideResult}>
            查看结果
          </button>
        </div>
      </section>

      {showResult ? (
        <section className="panel-card">
          <div className="panel-head">
            <h2>导览结果</h2>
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
          <div className={`resume-note ${arrived ? 'success' : ''}`}>
            {arrived
              ? '你已经把伙伴带到了正确地点，路线理解完全正确。'
              : '还没到目标地点，先回头看一下路线，再试试看。'}
          </div>
          <div className="action-row">
            <button type="button" className="secondary-btn" onClick={resetLevel}>
              再来一遍
            </button>
            <button type="button" className="primary-btn" onClick={passLevel}>
              {levelIndex === levels.length - 1 ? '完成校园导览，回到第3关复盘' : '确认过关，进入下一关'}
            </button>
          </div>
        </section>
      ) : null}
    </section>
  );
}
