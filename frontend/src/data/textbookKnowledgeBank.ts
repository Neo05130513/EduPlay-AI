import type { LessonSummary } from '../types/student';

export interface TextbookKnowledgeCard {
  title: string;
  sourceTitle: string;
  sourceLines: string[];
  keywords: string[];
  orderedSteps: string[];
  misconceptionTraps: string[];
  outputGoal: string;
}

const textbookKnowledgeBank: Record<string, TextbookKnowledgeCard> = {
  '数学|一年级|上册|5以内数的认识和加、减法': {
    title: '营地数量补给卡',
    sourceTitle: '课本知识：数一数、比一比、补一补',
    sourceLines: ['先数清目标数量，再看现在有几个。', '用加法表示补上来的数量，用减法表示拿走后的变化。', '最后要回到情境里判断是不是刚刚好。'],
    keywords: ['目标数量', '还差多少', '刚刚好'],
    orderedSteps: ['数清目标', '比较已有', '补齐缺口', '检查刚刚好'],
    misconceptionTraps: ['只凭眼睛猜数量', '补多了也不回查', '不说清还差几个'],
    outputGoal: '说清“还差多少、怎么补、为什么刚刚好”。',
  },
  '数学|一年级|上册|6～10的认识和加、减法': {
    title: '数字补给站任务卡',
    sourceTitle: '课本知识：6 到 10 的数量对应',
    sourceLines: ['看到数字要能找到对应数量。', '数量变化时，可以用加法或减法记录过程。', '算完以后要看结果和实物数量是否一致。'],
    keywords: ['6到10', '一一对应', '数量变化'],
    orderedSteps: ['认数字', '配数量', '写变化', '验结果'],
    misconceptionTraps: ['数字和数量没有对应', '只算式不看图', '不检查结果'],
    outputGoal: '把数字、数量和加减变化对应起来。',
  },
  '数学|一年级|上册|20以内的进位加法': {
    title: '进位加法连击卡',
    sourceTitle: '课本知识：凑十与拆分',
    sourceLines: ['先观察哪个数更接近 10。', '把另一个加数拆成能凑十的一部分和剩下的一部分。', '先凑成 10，再加剩下的数。'],
    keywords: ['凑十', '拆分', '进位'],
    orderedSteps: ['找接近10', '拆分加数', '先凑十', '加剩余', '回查结果'],
    misconceptionTraps: ['直接背答案', '拆分后漏掉剩余', '没有检查是否进位'],
    outputGoal: '讲清楚“先凑十，再加剩下”。',
  },
  '数学|二年级|上册|分类与整理': {
    title: '分类标准整理卡',
    sourceTitle: '课本知识：先定标准，再分类整理',
    sourceLines: ['同一批物品可以按不同标准分类。', '分类前要先说清标准。', '整理后要检查每一类是不是符合这个标准。'],
    keywords: ['分类标准', '同类', '检查'],
    orderedSteps: ['确定标准', '逐个分类', '检查同类', '说明结果'],
    misconceptionTraps: ['边分边换标准', '只按喜好分', '分完不检查'],
    outputGoal: '说清分类标准，以及结果为什么会不同。',
  },
  '数学|二年级|上册|厘米和米': {
    title: '长度单位判断卡',
    sourceTitle: '课本知识：厘米和米的使用场景',
    sourceLines: ['较短的物体常用厘米作单位。', '较长的距离或物体常用米作单位。', '选择单位后要判断结果是否符合生活经验。'],
    keywords: ['厘米', '米', '生活经验'],
    orderedSteps: ['看对象', '选单位', '比较长短', '回到场景检查'],
    misconceptionTraps: ['所有长度都用厘米', '不看物体大小', '只写数字不写单位'],
    outputGoal: '判断该用厘米还是米，并说明理由。',
  },
  '数学|二年级|下册|有余数的除法': {
    title: '平均分余数卡',
    sourceTitle: '课本知识：平均分后的剩余',
    sourceLines: ['先看一共要分多少，每份分几个。', '平均分后不能再分成完整一份的，就是余数。', '余数一定要比除数小。'],
    keywords: ['平均分', '商', '余数'],
    orderedSteps: ['确定总数', '确定每份', '平均分', '找余数', '检查余数大小'],
    misconceptionTraps: ['把剩下的也算成一份', '商和余数含义混淆', '余数大于或等于除数'],
    outputGoal: '解释商和余数分别表示什么。',
  },
  '语文|一年级|上册|1 天地人': {
    title: '识字画面对应卡',
    sourceTitle: '课本知识：字词与画面建立联系',
    sourceLines: ['“天、地、人”分别对应生活中的画面。', '认字时要看字形、读字音，也要说出它指向什么。', '朗读后可以回到画面里找对应关系。'],
    keywords: ['天', '地', '人'],
    orderedSteps: ['认字形', '读字音', '找画面', '说联系'],
    misconceptionTraps: ['只跟读不看字形', '字和画面没有对应', '读完不说含义'],
    outputGoal: '把“天、地、人”和生活画面连起来。',
  },
  '语文|一年级|上册|1 秋天': {
    title: '秋天景物朗读卡',
    sourceTitle: '课本知识：抓景物关键词读出画面',
    sourceLines: ['课文里会出现能表现秋天的景物。', '朗读时要抓住景物和变化，读出画面感。', '复盘时要能说出秋天发生了哪些变化。'],
    keywords: ['秋天景物', '变化', '画面感'],
    orderedSteps: ['找景物', '读变化', '想画面', '说发现'],
    misconceptionTraps: ['只读声音不看画面', '漏掉变化词', '不能说出看到什么'],
    outputGoal: '说出课文描写的秋天变化。',
  },
  '语文|二年级|上册|1 小蝌蚪找妈妈': {
    title: '故事线索追踪卡',
    sourceTitle: '课本知识：按顺序找变化线索',
    sourceLines: ['故事阅读要关注先后顺序。', '小蝌蚪找妈妈的过程里有角色、地点和身体变化。', '回答问题时要回到文本线索。'],
    keywords: ['顺序', '变化线索', '文本证据'],
    orderedSteps: ['找角色', '排顺序', '抓变化', '回文本证明'],
    misconceptionTraps: ['把顺序说乱', '只凭记忆回答', '漏掉身体变化'],
    outputGoal: '按顺序讲清小蝌蚪找妈妈的经过。',
  },
  '语文|二年级|上册|11 坐井观天': {
    title: '角色观点证据卡',
    sourceTitle: '课本知识：比较角色说法和观点',
    sourceLines: ['青蛙和小鸟看到的范围不同，说法也不同。', '理解故事要把角色说法和原因对应起来。', '最后要联系故事说出道理。'],
    keywords: ['角色观点', '不同说法', '故事道理'],
    orderedSteps: ['找角色说法', '比较不同', '说明原因', '总结道理'],
    misconceptionTraps: ['只记结论不找说法', '把角色观点混在一起', '不能联系故事说道理'],
    outputGoal: '说明青蛙和小鸟为什么看法不同。',
  },
};

function lessonKey(lesson: LessonSummary) {
  return `${lesson.subject}|${lesson.grade}|${lesson.term}|${lesson.lessonTitle}`;
}

function buildFallbackCard(lesson: LessonSummary): TextbookKnowledgeCard {
  const goals = lesson.learningGoals.length > 0 ? lesson.learningGoals : [`理解《${lesson.lessonTitle}》核心知识`];
  const steps = [
    lesson.taskStages[0]?.goal ?? `先观察《${lesson.lessonTitle}》的关键线索`,
    lesson.taskStages[1]?.goal ?? `完成《${lesson.lessonTitle}》的核心操作`,
    lesson.taskStages[2]?.goal ?? `回顾《${lesson.lessonTitle}》的学习结果`,
  ];

  return {
    title: `${lesson.lessonTitle.replace(/^\d+\s*/, '')}知识任务卡`,
    sourceTitle: `课本知识：${lesson.moduleTitle || lesson.lessonTitle}`,
    sourceLines: goals.slice(0, 3).map((goal) => `本课要用到：${goal}`),
    keywords: goals.slice(0, 3),
    orderedSteps: steps,
    misconceptionTraps: ['只完成表面动作', '没有回到课本知识', '做完后不复盘理由'],
    outputGoal: `把《${lesson.lessonTitle}》的关键知识说清楚并用到任务里。`,
  };
}

export function resolveTextbookKnowledgeCard(lesson: LessonSummary): TextbookKnowledgeCard {
  return textbookKnowledgeBank[lessonKey(lesson)] ?? buildFallbackCard(lesson);
}
