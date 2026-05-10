import { buildExclusiveLessonGameMeta } from './exclusiveLessonGameMeta';
import { resolveTextbookKnowledgeCard } from './textbookKnowledgeBank';
import type { TextbookKnowledgeCard } from './textbookKnowledgeBank';
import type { LessonSummary } from '../types/student';

export type LessonGameMechanic = 'evidence' | 'combo' | 'sort' | 'build' | 'route';

export interface LessonGameChoice {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
}

export interface LessonGameLevel {
  id: string;
  title: string;
  mechanic: LessonGameMechanic;
  story: string;
  challenge: string;
  knowledgePoint: string;
  correctFeedback: string;
  activity: LessonGameActivity;
  choices: LessonGameChoice[];
}

export interface LessonGameActivity {
  sourceTitle: string;
  sourceLines: string[];
  focusItems: string[];
  actionTitle: string;
  actionSlots: string[];
  trapHint: string;
  trapItems: string[];
  outputGoal: string;
}

export interface LessonGameBlueprint {
  title: string;
  scene: string;
  mission: string;
  reward: string;
  tone: string;
  completionLabel: string;
  knowledgeCard: TextbookKnowledgeCard;
  levels: LessonGameLevel[];
}

function subjectMechanics(subject: string): LessonGameMechanic[] {
  if (subject === '语文') return ['evidence', 'route', 'build', 'evidence', 'build'];
  if (subject === '数学') return ['route', 'combo', 'sort', 'combo', 'evidence'];
  if (subject === '英语') return ['evidence', 'sort', 'build', 'route', 'build'];
  if (subject === '美术' || subject === '音乐') return ['evidence', 'sort', 'build', 'route', 'build'];
  return ['evidence', 'route', 'sort', 'build', 'evidence'];
}

function mechanicLabel(mechanic: LessonGameMechanic) {
  const labels: Record<LessonGameMechanic, string> = {
    evidence: '线索侦查',
    combo: '连击推进',
    sort: '规则整理',
    build: '成果搭建',
    route: '路线选择',
  };
  return labels[mechanic];
}

function correctVerb(mechanic: LessonGameMechanic) {
  const labels: Record<LessonGameMechanic, string> = {
    evidence: '抓住关键证据',
    combo: '按步骤连续推进',
    sort: '先定标准再整理',
    build: '把素材搭成结果',
    route: '选择最稳路线',
  };
  return labels[mechanic];
}

function buildDistractors(lesson: LessonSummary, mechanic: LessonGameMechanic, point: string) {
  const knowledgeCard = resolveTextbookKnowledgeCard(lesson);
  const traps = knowledgeCard.misconceptionTraps;
  const looseTag = lesson.tags[0] ?? '只看表面线索';
  const moduleTitle = lesson.moduleTitle || '当前单元';

  if (mechanic === 'combo') {
    return [
      traps[0] ?? `跳过步骤，直接猜《${lesson.lessonTitle}》答案`,
      traps[1] ?? `只看一个数字，不检查${point}`,
    ];
  }

  if (mechanic === 'sort') {
    return [
      traps[0] ?? `不看规则，把${moduleTitle}里的内容混在一起`,
      traps[1] ?? `只按${looseTag}随便分一组`,
    ];
  }

  if (mechanic === 'build') {
    return [
      traps[1] ?? `只放一个零散素材，不说明${point}`,
      traps[2] ?? `把结果写完但不回看《${lesson.lessonTitle}》`,
    ];
  }

  if (mechanic === 'route') {
    return [
      traps[0] ?? `先绕开${point}，只走最短路线`,
      traps[2] ?? `不看任务目标，直接进入下一步`,
    ];
  }

  return [
    traps[0] ?? `只凭感觉判断，不回到${point}`,
    traps[1] ?? `只看${looseTag}，跳过关键证据`,
  ];
}

function actionTitle(mechanic: LessonGameMechanic) {
  const titles: Record<LessonGameMechanic, string> = {
    evidence: '证据扫描台',
    combo: '步骤连击轨道',
    sort: '规则分拣台',
    build: '成果搭建板',
    route: '知识路线图',
  };
  return titles[mechanic];
}

function buildActivity(
  knowledgeCard: TextbookKnowledgeCard,
  mechanic: LessonGameMechanic,
  point: string,
  index: number,
): LessonGameActivity {
  const focusItems = [point, ...knowledgeCard.keywords].filter(Boolean).slice(0, 4);
  const rotatingSteps = knowledgeCard.orderedSteps.length > 0
    ? knowledgeCard.orderedSteps
    : ['观察线索', '完成操作', '回看理由'];
  const actionSlots = rotatingSteps.slice(index % 2, index % 2 + 3);
  const safeSlots = actionSlots.length >= 3 ? actionSlots : rotatingSteps.slice(0, 3);

  return {
    sourceTitle: knowledgeCard.sourceTitle,
    sourceLines: knowledgeCard.sourceLines,
    focusItems,
    actionTitle: actionTitle(mechanic),
    actionSlots: safeSlots,
    trapHint: knowledgeCard.misconceptionTraps[index % knowledgeCard.misconceptionTraps.length] ?? '不要只完成表面动作。',
    trapItems: knowledgeCard.misconceptionTraps,
    outputGoal: knowledgeCard.outputGoal,
  };
}

function buildLevelChoices(lesson: LessonSummary, mechanic: LessonGameMechanic, point: string, index: number): LessonGameChoice[] {
  const correct = `${correctVerb(mechanic)}：${point}`;
  const distractors = buildDistractors(lesson, mechanic, point);
  const choices = [
    {
      id: `${index}-correct`,
      label: correct,
      correct: true,
      feedback: `命中关键点。你把《${lesson.lessonTitle}》里的“${point}”用在了正确位置。`,
    },
    {
      id: `${index}-distractor-1`,
      label: distractors[0],
      correct: false,
      feedback: `这一步还不够贴合课本。先回到“${point}”，再判断怎么推进。`,
    },
    {
      id: `${index}-distractor-2`,
      label: distractors[1],
      correct: false,
      feedback: `这个选择容易断链。游戏目标是把课本知识玩出来，不是只完成表面动作。`,
    },
  ];

  return index % 2 === 0 ? choices : [choices[1], choices[0], choices[2]];
}

export function buildLessonGameBlueprint(lesson: LessonSummary): LessonGameBlueprint {
  const meta = buildExclusiveLessonGameMeta(lesson);
  const knowledgeCard = resolveTextbookKnowledgeCard(lesson);
  const mechanics = subjectMechanics(lesson.subject);
  const knowledgePoints = [
    ...knowledgeCard.keywords,
    ...lesson.learningGoals,
    lesson.taskStages[0]?.goal,
    lesson.taskStages[1]?.goal,
    lesson.taskStages[2]?.goal,
  ].filter((item): item is string => Boolean(item));

  const safePoints = knowledgePoints.length > 0 ? knowledgePoints : [`理解《${lesson.lessonTitle}》的核心内容`];
  const levelCount = Math.max(5, Math.min(6, safePoints.length + 2));
  const levels = Array.from({ length: levelCount }, (_, index) => {
    const mechanic = mechanics[index % mechanics.length];
    const point = safePoints[index % safePoints.length];
    return {
      id: `level-${index + 1}`,
      title: `${mechanicLabel(mechanic)} ${index + 1}`,
      mechanic,
      story:
        index === 0
          ? `进入《${lesson.lessonTitle}》的专属关卡，先把课本里的关键线索点亮。`
          : index === levelCount - 1
            ? `最后一关要把前面拿到的线索合成学习成果。`
            : `继续推进第 ${index + 1} 个任务，把“${point}”用到游戏操作里。`,
      challenge: `请选择最能推进“${point}”的操作。`,
      knowledgePoint: point,
      correctFeedback: `完成 ${mechanicLabel(mechanic)}：${point}`,
      activity: buildActivity(knowledgeCard, mechanic, point, index),
      choices: buildLevelChoices(lesson, mechanic, point, index),
    };
  });

  return {
    title: meta.worldTitle,
    scene: meta.scene,
    mission: meta.missionName,
    reward: meta.reward,
    tone: meta.tone,
    completionLabel: meta.completionLabel,
    knowledgeCard,
    levels,
  };
}
