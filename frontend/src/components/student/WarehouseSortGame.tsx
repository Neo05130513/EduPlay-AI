import { useEffect, useMemo, useRef, useState } from 'react';

interface WarehouseSortGameProps {
  onComplete: () => void;
}

type StandardId = 'use' | 'color' | 'shape';
type ZoneId = string;
type AudioMode = 'voice' | 'effect' | 'music';

interface ItemCard {
  id: string;
  name: string;
  emoji: string;
  color: ZoneId;
  shape: ZoneId;
  use: ZoneId;
}

interface StandardMeta {
  emoji: string;
  title: string;
  description: string;
  voiceHint: string;
  zones: Array<{ id: ZoneId; label: string; emoji: string; hint: string }>;
}

interface LevelMeta {
  name: string;
  standards: StandardId[];
  itemIds: string[];
  message: string;
  goal: string;
  stageTitle: string;
  stageText: string;
  lamp: string;
  mission: string;
  openingVoice: string;
}

const knowledgeCards = [
  { title: '什么叫分类标准', body: '先定规则，再开始整理。同一轮只能按一个标准来分。' },
  { title: '同一批物品可以换标准', body: '同样的物品换成按颜色或按用途，结果会不同。' },
  { title: '整理后要回头检查', body: '看看每个区域里放的是不是同一类，别把标准混在一起。' },
] as const;

const misconceptionCards = [
  { title: '别一看到物品就急着放', body: '如果没先看任务板，就会一会儿按颜色、一会儿按用途。' },
  { title: '别只按平时习惯来放', body: '这轮如果按颜色分，就要先看颜色，不是看用途。' },
] as const;

const standards: Record<StandardId, StandardMeta> = {
  use: {
    emoji: '🧰',
    title: '按用途分',
    description: '玩具 / 学习 / 生活',
    voiceHint: '这一轮按用途分类，想想它是玩具、学习用品还是生活用品。',
    zones: [
      { id: 'toy', label: '玩具区', emoji: '🧸', hint: '会玩会摆弄的东西' },
      { id: 'study', label: '学习用品区', emoji: '✏️', hint: '上课和写字会用到' },
      { id: 'life', label: '生活用品区', emoji: '🧺', hint: '日常生活会用到' },
    ],
  },
  color: {
    emoji: '🌈',
    title: '按颜色分',
    description: '黄 / 绿 / 蓝',
    voiceHint: '这一轮按颜色分类，先看物品主颜色。',
    zones: [
      { id: 'yellow', label: '金黄区', emoji: '🟡', hint: '黄颜色的物品' },
      { id: 'green', label: '青绿区', emoji: '🟢', hint: '绿颜色的物品' },
      { id: 'blue', label: '湛蓝区', emoji: '🔵', hint: '蓝颜色的物品' },
    ],
  },
  shape: {
    emoji: '🔷',
    title: '按形状分',
    description: '圆 / 长 / 方',
    voiceHint: '这一轮按形状分类，想想它更像圆的、长的还是方的。',
    zones: [
      { id: 'round', label: '圆圆区', emoji: '⚪', hint: '圆圆滚滚的物品' },
      { id: 'long', label: '长长区', emoji: '📏', hint: '细长条的物品' },
      { id: 'block', label: '方方区', emoji: '🟫', hint: '方方正正的物品' },
    ],
  },
};

const allItems: ItemCard[] = [
  { id: 'ball', name: '小皮球', emoji: '⚽', color: 'yellow', shape: 'round', use: 'toy' },
  { id: 'blocks', name: '积木盒', emoji: '🧱', color: 'green', shape: 'block', use: 'toy' },
  { id: 'toyCar', name: '小汽车', emoji: '🚗', color: 'blue', shape: 'block', use: 'toy' },
  { id: 'pencil', name: '铅笔', emoji: '✏️', color: 'yellow', shape: 'long', use: 'study' },
  { id: 'ruler', name: '直尺', emoji: '📏', color: 'green', shape: 'long', use: 'study' },
  { id: 'notebook', name: '练习本', emoji: '📘', color: 'blue', shape: 'block', use: 'study' },
  { id: 'umbrella', name: '小雨伞', emoji: '☂️', color: 'blue', shape: 'long', use: 'life' },
  { id: 'towel', name: '毛巾卷', emoji: '🧻', color: 'yellow', shape: 'round', use: 'life' },
  { id: 'lunchBox', name: '便当盒', emoji: '🍱', color: 'green', shape: 'block', use: 'life' },
];

const levels: LevelMeta[] = [
  {
    name: '任务板关',
    standards: ['use'],
    itemIds: ['ball', 'pencil', 'umbrella', 'blocks', 'ruler', 'lunchBox'],
    message: '先学会按用途分，把最容易看出来的 6 件物品整理好。',
    goal: '先定标准',
    stageTitle: '入口货架修复',
    stageText: '先学会看任务板，按用途整理。',
    lamp: '💡',
    mission: '先定标准，再整理入口货架。',
    openingVoice: '欢迎来到星光仓库。第一轮先按用途分类。',
  },
  {
    name: '颜色货架关',
    standards: ['color'],
    itemIds: ['ball', 'pencil', 'notebook', 'ruler', 'umbrella', 'lunchBox'],
    message: '这次换成按颜色分，同样仓库会出现不同结果。',
    goal: '感受标准改变',
    stageTitle: '彩灯货架启动',
    stageText: '同一批物品换成按颜色分类。',
    lamp: '🟡',
    mission: '按颜色分类，让彩灯货架重新点亮。',
    openingVoice: '第二轮改成按颜色分类，看看结果会怎样变化。',
  },
  {
    name: '形状判断关',
    standards: ['shape'],
    itemIds: ['ball', 'towel', 'pencil', 'umbrella', 'blocks', 'notebook'],
    message: '现在按形状分，开始注意圆、长、方的区别。',
    goal: '避免凭感觉分',
    stageTitle: '形状仓打开',
    stageText: '开始比较圆、长、方。',
    lamp: '🔷',
    mission: '按形状分类，别凭感觉乱分。',
    openingVoice: '第三轮按形状分类，要看清楚再放。',
  },
  {
    name: '换标准重整关',
    standards: ['use', 'color'],
    itemIds: ['ball', 'blocks', 'pencil', 'ruler', 'umbrella', 'towel'],
    message: '同一批物品这次会切换标准重整。',
    goal: '理解结果由标准决定',
    stageTitle: '双模式演练',
    stageText: '可以切换标准重整同一批物品。',
    lamp: '🔁',
    mission: '切换标准重新整理，理解结果由标准决定。',
    openingVoice: '第四轮你可以切换标准重整同一批物品。',
  },
  {
    name: '整库修复关',
    standards: ['use', 'color', 'shape'],
    itemIds: ['ball', 'blocks', 'toyCar', 'pencil', 'ruler', 'notebook', 'umbrella', 'towel', 'lunchBox'],
    message: '最后一关自己选标准，完整整理整个仓库。',
    goal: '综合运用分类能力',
    stageTitle: '整库修复模式',
    stageText: '自己选择最合适的标准完成整库恢复。',
    lamp: '🏮',
    mission: '自选标准完成整库修复。',
    openingVoice: '最后一轮，请你自己选择标准，完成整库修复。',
  },
];

function buildLevelItems(level: LevelMeta) {
  return allItems.filter((item) => level.itemIds.includes(item.id));
}

function getZoneLabel(item: ItemCard, standardId: StandardId) {
  return standards[standardId].zones.find((zone) => zone.id === item[standardId])?.label ?? '';
}

export function WarehouseSortGame({ onComplete }: WarehouseSortGameProps) {
  const [levelIndex, setLevelIndex] = useState(0);
  const [selectedStandard, setSelectedStandard] = useState<StandardId>(levels[0].standards[0]);
  const [placements, setPlacements] = useState<Record<string, ZoneId>>({});
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [toast, setToast] = useState('先看任务板，再点右上角的小喇叭听一遍提示。');
  const [repairScore, setRepairScore] = useState(3);
  const [audioSettings, setAudioSettings] = useState<Record<AudioMode, boolean>>({
    voice: true,
    effect: true,
    music: true,
  });
  const [lastVoice, setLastVoice] = useState(levels[0].openingVoice);
  const audioContextRef = useRef<AudioContext | null>(null);

  const level = levels[levelIndex];
  const currentStandard = standards[selectedStandard];
  const levelItems = useMemo(() => buildLevelItems(level), [level]);
  const placedCount = Object.keys(placements).length;
  const allPlaced = placedCount === levelItems.length;
  const repairPercent = Math.round(((completedLevels.length + (showResult ? 1 : 0)) / levels.length) * 100);

  const speak = (text: string) => {
    setLastVoice(text);
    if (!audioSettings.voice || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.9;
    utterance.pitch = 1.08;
    window.speechSynthesis.speak(utterance);
  };

  const beep = (kind: 'ok' | 'bad' | 'win' | 'tap') => {
    if (!audioSettings.effect || typeof window === 'undefined') return;
    const ACtx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!ACtx) return;
    if (!audioContextRef.current) audioContextRef.current = new ACtx();
    const ctx = audioContextRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const map = { ok: [620, 860, 0.18], bad: [220, 160, 0.22], win: [520, 980, 0.34], tap: [340, 410, 0.1] } as const;
    const [start, end, duration] = map[kind];
    const now = ctx.currentTime;
    osc.type = kind === 'bad' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(start, now);
    osc.frequency.linearRampToValueAtTime(end, now + duration);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.start(now);
    osc.stop(now + duration);
  };

  useEffect(() => {
    setSelectedStandard(level.standards[0]);
    setPlacements({});
    setSelectedItemId(null);
    setShowResult(false);
    setRepairScore(3);
    setToast(level.openingVoice);
    speak(level.openingVoice);
  }, [levelIndex]);

  const chooseStandard = (next: StandardId) => {
    setSelectedStandard(next);
    setPlacements({});
    setSelectedItemId(null);
    setShowResult(false);
    setRepairScore(3);
    const text = `已切换到${standards[next].title}。${standards[next].voiceHint}`;
    setToast(text);
    beep('tap');
    speak(text);
  };

  const placeItem = (zoneId: ZoneId) => {
    if (!selectedItemId) return;
    const item = levelItems.find((entry) => entry.id === selectedItemId);
    if (!item || placements[item.id]) return;

    if (item[selectedStandard] === zoneId) {
      setPlacements((prev) => ({ ...prev, [item.id]: zoneId }));
      setSelectedItemId(null);
      const remaining = levelItems.length - (placedCount + 1);
      const text = remaining > 0 ? `${item.name} 放对了，还剩 ${remaining} 件。` : '这一轮的物品都整理好了。';
      setToast(text);
      beep('ok');
      speak(text);
    } else {
      const text = `先别急，${item.name} 不属于这里。这一轮是${currentStandard.title}。`;
      setRepairScore((prev) => Math.max(1, prev - 1));
      setToast(text);
      beep('bad');
      speak(text);
    }
  };

  const resultSummary = useMemo(() => {
    return currentStandard.zones.map((zone) => ({
      ...zone,
      count: levelItems.filter((item) => placements[item.id] === zone.id).length,
    }));
  }, [currentStandard.zones, levelItems, placements]);

  const showLevelResult = () => {
    if (!allPlaced) {
      const text = '还有物品没整理完，先把所有物品都放好。';
      setToast(text);
      beep('bad');
      speak(text);
      return;
    }
    setShowResult(true);
    const text = `整理结果出来啦。你已经按${currentStandard.title}完成了${level.name}。`;
    setToast(text);
    beep('win');
    speak(text);
  };

  const resetLevel = () => {
    setPlacements({});
    setSelectedItemId(null);
    setShowResult(false);
    setRepairScore(3);
    setToast(currentStandard.voiceHint);
    speak(currentStandard.voiceHint);
  };

  const passLevel = () => {
    if (!completedLevels.includes(levelIndex)) {
      setCompletedLevels((prev) => [...prev, levelIndex]);
    }
    if (levelIndex === levels.length - 1) {
      speak('太棒了，你已经完成整库修复任务，现在回到第3关继续复盘吧。');
      onComplete();
      return;
    }
    setLevelIndex((prev) => prev + 1);
  };

  const stars = Array.from({ length: 3 }, (_, i) => (i < repairScore ? '⭐' : '☆'));

  return (
    <section className="warehouse-game warehouse-upgraded-game">
      <section className="panel-card warehouse-world-hero">
        <div className="warehouse-topline">
          <span className="eyebrow">🌟 高保真样板课</span>
          <span className="reward-pill">第 {levelIndex + 1} / {levels.length} 轮</span>
        </div>
        <div className="warehouse-hero-main warehouse-world-main">
          <div>
            <h2>星光仓库修复站</h2>
            <p>{level.stageText}</p>
          </div>
          <div className="warehouse-avatar warehouse-chief-avatar">🦊</div>
        </div>
        <div className="warehouse-world-kpis">
          <div className="warehouse-stat warehouse-world-stat"><strong>{repairPercent}%</strong><span>修复度</span></div>
          <div className="warehouse-stat warehouse-world-stat"><strong>{placedCount}/{levelItems.length}</strong><span>已整理</span></div>
          <div className="warehouse-stat warehouse-world-stat"><strong>{repairScore}⭐</strong><span>评分</span></div>
          <div className="warehouse-stat warehouse-world-stat"><strong>{level.mission}</strong><span>任务</span></div>
        </div>
        <div className="warehouse-audio-bar">
          {(['voice', 'effect', 'music'] as AudioMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              className={`warehouse-audio-chip ${audioSettings[mode] ? 'active' : ''}`}
              onClick={() => setAudioSettings((prev) => ({ ...prev, [mode]: !prev[mode] }))}
            >
              {mode === 'voice' ? '🔊 语音' : mode === 'effect' ? '🎵 音效' : '🎶 BGM'}
            </button>
          ))}
          <button type="button" className="warehouse-audio-chip replay" onClick={() => speak(lastVoice)}>
            🔁 再听一次
          </button>
        </div>
      </section>

      <section className="panel-card warehouse-course-panel">
        <div className="panel-head">
          <h2>本课目标</h2>
          <span>先定标准，再整理仓库</span>
        </div>
        <div className="warehouse-mission-grid">
          <div className="prototype-stage-card warehouse-mission-card">
            <strong>角色身份</strong>
            <p>你是仓库整理小队长，要帮小狐星把仓库恢复整齐。</p>
          </div>
          <div className="prototype-stage-card warehouse-mission-card">
            <strong>今天要学会</strong>
            <p>先定分类标准，再按标准整理，还要会检查结果。</p>
          </div>
          <div className="prototype-stage-card warehouse-mission-card">
            <strong>完成奖励</strong>
            <p>点亮仓库区域、获得修复星级，并带着方法回到复盘页。</p>
          </div>
        </div>
      </section>

      <section className="panel-card warehouse-knowledge-panel">
        <div className="panel-head">
          <h2>知识准备区</h2>
          <span>不会读也能听</span>
        </div>
        <div className="warehouse-knowledge-grid">
          {knowledgeCards.map((card) => (
            <div key={card.title} className="warehouse-knowledge-card">
              <div className="warehouse-knowledge-topline">
                <strong>{card.title}</strong>
                <button type="button" className="warehouse-mini-audio" onClick={() => speak(card.body)}>
                  🔊 听一听
                </button>
              </div>
              <p>{card.body}</p>
            </div>
          ))}
        </div>
        <div className="warehouse-misconception-grid">
          {misconceptionCards.map((card) => (
            <div key={card.title} className="warehouse-misconception-card">
              <div className="warehouse-knowledge-topline">
                <strong>{card.title}</strong>
                <button type="button" className="warehouse-mini-audio" onClick={() => speak(card.body)}>
                  🔊 提醒我
                </button>
              </div>
              <p>{card.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="panel-card warehouse-quest-panel">
        <div className="panel-head">
          <h2>五轮修复进度</h2>
          <span>{level.name}</span>
        </div>
        <div className="warehouse-quest-track">
          {levels.map((entry, index) => (
            <div
              key={entry.name}
              className={`warehouse-quest-node ${completedLevels.includes(index) ? 'done' : index === levelIndex ? 'active' : ''}`}
            >
              <div className="warehouse-quest-icon">{completedLevels.includes(index) ? '✅' : entry.lamp}</div>
              <strong>{index + 1}</strong>
              <span>{entry.name}</span>
            </div>
          ))}
        </div>
        <div className="warehouse-stage-card warehouse-story-card">
          <div className="warehouse-lamp">{level.lamp}</div>
          <div>
            <strong>{level.stageTitle}</strong>
            <p>{toast}</p>
          </div>
        </div>
      </section>

      <section className="panel-card warehouse-standard-panel">
        <div className="panel-head">
          <h2>选择整理标准</h2>
          <span>{currentStandard.title}</span>
        </div>
        <div className="warehouse-standard-grid upgraded">
          {(Object.keys(standards) as StandardId[]).map((standardId) => {
            const meta = standards[standardId];
            const enabled = level.standards.includes(standardId);
            return (
              <button
                key={standardId}
                type="button"
                className={`warehouse-standard ${selectedStandard === standardId ? 'active' : ''} ${enabled ? '' : 'locked'}`}
                onClick={() => enabled && chooseStandard(standardId)}
                disabled={!enabled}
              >
                <span className="warehouse-standard-emoji">{meta.emoji}</span>
                <strong>{meta.title}</strong>
                <small>{meta.description}</small>
              </button>
            );
          })}
        </div>
      </section>

      <section className="panel-card warehouse-sort-panel">
        <div className="panel-head">
          <h2>核心玩法：仓库修复</h2>
          <span>{level.mission}</span>
        </div>

        <div className="warehouse-layout upgraded">
          <div>
            <div className="warehouse-subtitle">待整理物品</div>
            <div className="warehouse-items-grid upgraded">
              {levelItems.map((item) => {
                const placed = Boolean(placements[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`warehouse-item ${selectedItemId === item.id ? 'active' : ''} ${placed ? 'placed' : ''}`}
                    onClick={() => !placed && (setSelectedItemId(item.id), beep('tap'))}
                    disabled={placed}
                  >
                    <span className="warehouse-item-emoji">{item.emoji}</span>
                    <strong>{item.name}</strong>
                    <small>{getZoneLabel(item, selectedStandard)}</small>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="warehouse-subtitle">收纳区域</div>
            <div className="warehouse-zone-list upgraded">
              {currentStandard.zones.map((zone) => {
                const zoneItems = levelItems.filter((item) => placements[item.id] === zone.id);
                return (
                  <button key={zone.id} type="button" className="warehouse-zone upgraded" onClick={() => placeItem(zone.id)}>
                    <div className="warehouse-zone-head">
                      <span className="warehouse-zone-icon">{zone.emoji}</span>
                      <div>
                        <strong>{zone.label}</strong>
                        <small>{zone.hint}</small>
                      </div>
                    </div>
                    <div className="warehouse-zone-slots">
                      {zoneItems.length > 0 ? zoneItems.map((item) => <span key={item.id}>{item.emoji}</span>) : <small>点这里收纳</small>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="action-row">
          <button type="button" className="secondary-btn" onClick={resetLevel}>
            重新整理这一轮
          </button>
          <button type="button" className="primary-btn" onClick={showLevelResult}>
            查看修复结果
          </button>
        </div>
      </section>

      {showResult ? (
        <section className="panel-card warehouse-result-panel-upgraded">
          <div className="panel-head">
            <h2>修复结果与复盘</h2>
            <span>这一轮整理完成</span>
          </div>
          <div className="warehouse-result-grid upgraded">
            {resultSummary.map((zone) => (
              <div key={zone.id} className="warehouse-result-card upgraded">
                <strong>{zone.count}</strong>
                <span>
                  {zone.emoji} {zone.label}
                </span>
                <small>{zone.hint}</small>
              </div>
            ))}
          </div>
          <div className="warehouse-review-grid">
            <div className="prototype-stage-card warehouse-review-card">
              <strong>你用的标准</strong>
              <p>{currentStandard.title}。这说明分类结果由标准决定。</p>
            </div>
            <div className="prototype-stage-card warehouse-review-card">
              <strong>今天的提醒</strong>
              <p>别把“平时放哪里”和“这一轮按什么分”混在一起。</p>
            </div>
            <div className="prototype-stage-card warehouse-review-card">
              <strong>迁移到生活里</strong>
              <p>如果整理书包，你会按用途分，还是按颜色分？</p>
            </div>
          </div>
          <div className="resume-note success">整理完成：你已经按“{currentStandard.title}”把物品归好了。</div>
          <div className="action-row">
            <button type="button" className="secondary-btn" onClick={resetLevel}>
              再整理一遍
            </button>
            <button type="button" className="primary-btn" onClick={passLevel}>
              {levelIndex === levels.length - 1 ? '完成整库修复，回到第3关复盘' : '确认修复，进入下一轮'}
            </button>
          </div>
        </section>
      ) : null}

      <section className="panel-card warehouse-helper-panel">
        <div className="panel-head">
          <h2>修复星级</h2>
          <span>错了也能继续</span>
        </div>
        <div className="warehouse-stars large">
          {stars.map((star, index) => (
            <span key={`summary-star-${index}`}>{star}</span>
          ))}
        </div>
        <p>当前保留 {repairScore} 颗修复星。错放不会清空整关，但会少一点奖励感，孩子还能继续推进。</p>
      </section>
    </section>
  );
}
