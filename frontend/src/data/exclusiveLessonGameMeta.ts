import type { LessonSummary } from '../types/student';

export interface ExclusiveLessonGameMeta {
  badge: string;
  worldTitle: string;
  missionName: string;
  scene: string;
  reward: string;
  tone: string;
  feedback: string;
  completionLabel: string;
}

function getSubjectWorld(lesson: LessonSummary) {
  if (lesson.subject === '语文') {
    return {
      world: '星光文本剧场',
      scene: '读线索、找证据、说清楚',
      reward: '点亮阅读星灯',
    };
  }

  if (lesson.subject === '数学') {
    return {
      world: '数字机关岛',
      scene: '找线索、推步骤、验结果',
      reward: '点亮数字机关',
    };
  }

  if (lesson.subject === '英语') {
    return {
      world: '单词航线站',
      scene: '听读词句、匹配语境、完成表达',
      reward: '解锁航线贴纸',
    };
  }

  return {
    world: '学习任务星球',
    scene: '锁定目标、完成挑战、回收结果',
    reward: '点亮学习徽章',
  };
}

function getLessonTheme(lessonTitle: string) {
  if (lessonTitle.includes('秋天')) return '秋天观察员';
  if (lessonTitle.includes('天地人')) return '天地人识字星';
  if (lessonTitle.includes('小蝌蚪')) return '小蝌蚪线索员';
  if (lessonTitle.includes('坐井观天')) return '天空观点侦探';
  if (lessonTitle.includes('加法') || lessonTitle.includes('减法')) return '算式补给官';
  if (lessonTitle.includes('乘') || lessonTitle.includes('除')) return '乘除连击手';
  if (lessonTitle.includes('余数')) return '余数分配师';
  if (lessonTitle.includes('万以内')) return '数位推进官';
  if (lessonTitle.includes('图形')) return '图形观察员';
  return lessonTitle.replace(/^\d+\s*/, '');
}

export function buildExclusiveLessonGameMeta(lesson: LessonSummary): ExclusiveLessonGameMeta {
  const subjectWorld = getSubjectWorld(lesson);
  const lessonTheme = getLessonTheme(lesson.lessonTitle);
  const prototypeLabel = lesson.prototypeLabel ?? lesson.playTemplate ?? '核心闯关';

  return {
    badge: '专属课次玩法',
    worldTitle: `${lessonTheme} · ${subjectWorld.world}`,
    missionName: `${lesson.lessonTitle}专属挑战`,
    scene: `${prototypeLabel} · ${subjectWorld.scene}`,
    reward: lesson.deliveryStatus === 'full_experience' ? `${subjectWorld.reward} · 完整体验` : subjectWorld.reward,
    tone: `这一关围绕《${lesson.lessonTitle}》生成，目标是把本课知识真正玩出来，而不是套用通用题壳。`,
    feedback: lesson.reviewHint ?? `完成后把《${lesson.lessonTitle}》的关键方法带回第 3 关复盘。`,
    completionLabel: `完成《${lesson.lessonTitle}》专属挑战，回到第3关复盘`,
  };
}
