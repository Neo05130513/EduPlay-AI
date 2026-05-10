import type { ComponentType } from 'react';
import { CampSupplyGame } from '../components/student/CampSupplyGame';
import { CampusGuideGame } from '../components/student/CampusGuideGame';
import { LessonAdventureGame } from '../components/student/LessonAdventureGame';
import { MeasureLayoutGame } from '../components/student/MeasureLayoutGame';
import type { LessonSummary, StudentGameResult } from '../types/student';
import { WarehouseSortGame } from '../components/student/WarehouseSortGame';

interface PrototypeGameComponentProps {
  lesson: LessonSummary;
  practiceFocus?: string;
  onComplete: (result?: StudentGameResult) => void;
}

export interface PrototypeGameRegistryItem {
  emoji: string;
  title: string;
  scene: string;
  hint: string;
  kind: 'exclusive' | 'template' | 'generic';
  completionLabel?: string;
  component?: ComponentType<PrototypeGameComponentProps>;
}

const LanguageReadGame = ({ lesson, practiceFocus, onComplete }: PrototypeGameComponentProps) => (
  <LessonAdventureGame lesson={lesson} practiceFocus={practiceFocus} onComplete={onComplete} />
);
const LanguageMatchGame = ({ lesson, practiceFocus, onComplete }: PrototypeGameComponentProps) => (
  <LessonAdventureGame lesson={lesson} practiceFocus={practiceFocus} onComplete={onComplete} />
);
const LanguageQaGame = ({ lesson, practiceFocus, onComplete }: PrototypeGameComponentProps) => (
  <LessonAdventureGame lesson={lesson} practiceFocus={practiceFocus} onComplete={onComplete} />
);
const ExpressionGame = ({ lesson, practiceFocus, onComplete }: PrototypeGameComponentProps) => (
  <LessonAdventureGame lesson={lesson} practiceFocus={practiceFocus} onComplete={onComplete} />
);
const ConceptGame = ({ lesson, practiceFocus, onComplete }: PrototypeGameComponentProps) => (
  <LessonAdventureGame lesson={lesson} practiceFocus={practiceFocus} onComplete={onComplete} />
);
const SprintGame = ({ lesson, practiceFocus, onComplete }: PrototypeGameComponentProps) => (
  <LessonAdventureGame lesson={lesson} practiceFocus={practiceFocus} onComplete={onComplete} />
);
const GenericGame = ({ lesson, practiceFocus, onComplete }: PrototypeGameComponentProps) => (
  <LessonAdventureGame lesson={lesson} practiceFocus={practiceFocus} onComplete={onComplete} />
);
const SupplyGame = ({ onComplete }: PrototypeGameComponentProps) => <CampSupplyGame onComplete={onComplete} />;
const GuideGame = ({ onComplete }: PrototypeGameComponentProps) => <CampusGuideGame onComplete={onComplete} />;
const MeasureGame = ({ onComplete }: PrototypeGameComponentProps) => <MeasureLayoutGame onComplete={onComplete} />;
const SortGame = ({ onComplete }: PrototypeGameComponentProps) => <WarehouseSortGame onComplete={onComplete} />;

export const prototypeGameRegistry: Record<string, PrototypeGameRegistryItem> = {
  'warehouse-sort': {
    emoji: '📦',
    title: '仓库整理',
    scene: '规则分类型 · 拖拽归类 · 世界反馈',
    hint: '把整理结果带回任务流，继续完成第 3 关复盘。',
    kind: 'exclusive',
    completionLabel: '完成仓库整理，回到第3关复盘',
    component: SortGame,
  },
  'measure-layout': {
    emoji: '📏',
    title: '测量布置',
    scene: '空间匹配型 · 长短判断 · 布置反馈',
    hint: '把刚刚好的判断带回任务流，继续完成第 3 关复盘。',
    kind: 'exclusive',
    completionLabel: '完成测量布置，回到第3关复盘',
    component: MeasureGame,
  },
  'campus-guide': {
    emoji: '🧭',
    title: '校园小导游',
    scene: '路线探索型 · 节点移动 · 目标到达反馈',
    hint: '把路线判断带回任务流，继续完成第 3 关复盘。',
    kind: 'exclusive',
    completionLabel: '完成校园导览，回到第3关复盘',
    component: GuideGame,
  },
  'camp-supply': {
    emoji: '🎒',
    title: '营地补给',
    scene: '资源分配型 · 补齐缺口 · 刚刚好反馈',
    hint: '把补给结果带回任务流，继续完成第 3 关复盘。',
    kind: 'exclusive',
    completionLabel: '完成营地补给，回到第3关复盘',
    component: SupplyGame,
  },
  'language-read': {
    emoji: '🗺️',
    title: '课本专属冒险',
    scene: '课本线索型 · 多关推进 · 即时知识反馈',
    hint: '系统会根据本课学习目标生成至少 5 个知识关卡，完成后回到第 3 关复盘。',
    kind: 'template',
    completionLabel: '完成课本冒险，回到第3关复盘',
    component: LanguageReadGame,
  },
  'language-match': {
    emoji: '🧩',
    title: '课本专属冒险',
    scene: '课本线索型 · 多关推进 · 即时知识反馈',
    hint: '系统会根据本课学习目标生成至少 5 个知识关卡，完成后回到第 3 关复盘。',
    kind: 'template',
    completionLabel: '完成课本冒险，回到第3关复盘',
    component: LanguageMatchGame,
  },
  'language-qa': {
    emoji: '🕵️',
    title: '课本专属冒险',
    scene: '证据回溯型 · 多关推进 · 文本依据反馈',
    hint: '系统会根据本课学习目标生成至少 5 个知识关卡，完成后回到第 3 关复盘。',
    kind: 'template',
    completionLabel: '完成课本冒险，回到第3关复盘',
    component: LanguageQaGame,
  },
  'expression-studio': {
    emoji: '📝',
    title: '课本专属冒险',
    scene: '表达构建型 · 素材搭建 · 成果反馈',
    hint: '系统会根据本课学习目标生成至少 5 个知识关卡，完成后回到第 3 关复盘。',
    kind: 'template',
    completionLabel: '完成课本冒险，回到第3关复盘',
    component: ExpressionGame,
  },
  'math-concept': {
    emoji: '🧠',
    title: '课本专属冒险',
    scene: '概念实验型 · 路线选择 · 连击反馈',
    hint: '系统会根据本课学习目标生成至少 5 个知识关卡，完成后回到第 3 关复盘。',
    kind: 'template',
    completionLabel: '完成课本冒险，回到第3关复盘',
    component: ConceptGame,
  },
  'math-sprint': {
    emoji: '⚡',
    title: '课本专属冒险',
    scene: '策略连击型 · 步骤推进 · 结果回查',
    hint: '系统会根据本课学习目标生成至少 5 个知识关卡，完成后回到第 3 关复盘。',
    kind: 'template',
    completionLabel: '完成课本冒险，回到第3关复盘',
    component: SprintGame,
  },
  'generic-task': {
    emoji: '🧠',
    title: '课本专属冒险',
    scene: '目标锁定型 · 多关推进 · 回流复盘',
    hint: '用于承接所有未命中手工专属玩法的课次，保证每节课都有可玩的知识关卡。',
    kind: 'generic',
    completionLabel: '完成课本冒险，回到第3关复盘',
    component: GenericGame,
  },
};
