export interface WeeklyLessonRef {
  subject: string;
  grade: string;
  term: string;
  lessonTitle: string;
}

export type WeeklyDeliveryStatus = 'showcase' | 'full_experience';

export function buildWeeklyLessonKey(ref: WeeklyLessonRef): string {
  return [ref.subject, ref.grade, ref.term, ref.lessonTitle].join('::');
}

export const weeklyFullExperienceLessonRefs: WeeklyLessonRef[] = [
  { subject: '数学', grade: '一年级', term: '上册', lessonTitle: '5以内数的认识和加、减法' },
  { subject: '数学', grade: '一年级', term: '上册', lessonTitle: '6～10的认识和加、减法' },
  { subject: '数学', grade: '一年级', term: '上册', lessonTitle: '20以内的进位加法' },
  { subject: '数学', grade: '二年级', term: '上册', lessonTitle: '7～9的表内乘、除法' },
  { subject: '数学', grade: '二年级', term: '上册', lessonTitle: '分类与整理' },
  { subject: '数学', grade: '二年级', term: '上册', lessonTitle: '厘米和米' },
  { subject: '数学', grade: '二年级', term: '上册', lessonTitle: '校园小导游' },
  { subject: '数学', grade: '二年级', term: '下册', lessonTitle: '有余数的除法' },
  { subject: '数学', grade: '二年级', term: '下册', lessonTitle: '万以内的加法和减法' },
  { subject: '语文', grade: '一年级', term: '上册', lessonTitle: '1 天地人' },
  { subject: '语文', grade: '一年级', term: '上册', lessonTitle: '1 秋天' },
  { subject: '语文', grade: '二年级', term: '上册', lessonTitle: '1 小蝌蚪找妈妈' },
  { subject: '语文', grade: '二年级', term: '上册', lessonTitle: '11 坐井观天' },
];

export const weeklyDisplayLessonRefs: WeeklyLessonRef[] = [
  { subject: '数学', grade: '一年级', term: '上册', lessonTitle: '数学游戏' },
  ...weeklyFullExperienceLessonRefs.slice(0, 3),
  { subject: '数学', grade: '一年级', term: '上册', lessonTitle: '认识立体图形' },
  { subject: '数学', grade: '一年级', term: '上册', lessonTitle: '11～20的认识' },
  ...[
    { subject: '数学', grade: '二年级', term: '上册', lessonTitle: '7～9的表内乘、除法' },
    { subject: '数学', grade: '二年级', term: '上册', lessonTitle: '厘米和米' },
    { subject: '数学', grade: '二年级', term: '上册', lessonTitle: '分类与整理' },
    { subject: '数学', grade: '二年级', term: '上册', lessonTitle: '1～6的表内乘法' },
    { subject: '数学', grade: '二年级', term: '上册', lessonTitle: '1～6的表内除法' },
    { subject: '数学', grade: '二年级', term: '上册', lessonTitle: '身体上的尺子' },
    { subject: '数学', grade: '二年级', term: '上册', lessonTitle: '校园小导游' },
    { subject: '数学', grade: '二年级', term: '下册', lessonTitle: '时间在哪里' },
    { subject: '数学', grade: '二年级', term: '下册', lessonTitle: '有余数的除法' },
    { subject: '数学', grade: '二年级', term: '下册', lessonTitle: '数量间的乘除关系' },
    { subject: '数学', grade: '二年级', term: '下册', lessonTitle: '万以内数的认识' },
    { subject: '数学', grade: '二年级', term: '下册', lessonTitle: '万以内的加法和减法' },
  ],
  ...[
    { subject: '语文', grade: '一年级', term: '上册', lessonTitle: '1 天地人' },
    { subject: '语文', grade: '一年级', term: '上册', lessonTitle: '2 金木水火土' },
    { subject: '语文', grade: '一年级', term: '上册', lessonTitle: '1 秋天' },
    { subject: '语文', grade: '一年级', term: '上册', lessonTitle: '4 四季' },
    { subject: '语文', grade: '一年级', term: '上册', lessonTitle: '5 小小的船' },
    { subject: '语文', grade: '一年级', term: '上册', lessonTitle: '8 比尾巴' },
    { subject: '语文', grade: '一年级', term: '上册', lessonTitle: '9 乌鸦喝水' },
    { subject: '语文', grade: '二年级', term: '上册', lessonTitle: '1 小蝌蚪找妈妈' },
    { subject: '语文', grade: '二年级', term: '上册', lessonTitle: '2 我是什么' },
    { subject: '语文', grade: '二年级', term: '上册', lessonTitle: '3 植物妈妈有办法' },
    { subject: '语文', grade: '二年级', term: '上册', lessonTitle: '1 场景歌' },
    { subject: '语文', grade: '二年级', term: '上册', lessonTitle: '2 树之歌' },
    { subject: '语文', grade: '二年级', term: '上册', lessonTitle: '3 拍手歌' },
    { subject: '语文', grade: '二年级', term: '上册', lessonTitle: '11 坐井观天' },
    { subject: '语文', grade: '二年级', term: '上册', lessonTitle: '12 寒号鸟' },
    { subject: '语文', grade: '二年级', term: '上册', lessonTitle: '19 雾在哪里' },
    { subject: '语文', grade: '二年级', term: '上册', lessonTitle: '20 雪孩子' },
    { subject: '语文', grade: '二年级', term: '上册', lessonTitle: '21 称赞' },
  ],
];

export const weeklyDisplayLessonKeySet = new Set(weeklyDisplayLessonRefs.map(buildWeeklyLessonKey));
export const weeklyFullExperienceLessonKeySet = new Set(weeklyFullExperienceLessonRefs.map(buildWeeklyLessonKey));
export const weeklyDisplayLessonOrder = new Map(
  weeklyDisplayLessonRefs.map((ref, index) => [buildWeeklyLessonKey(ref), index])
);

export function resolveWeeklyDeliveryStatus(ref: WeeklyLessonRef): WeeklyDeliveryStatus | null {
  const key = buildWeeklyLessonKey(ref);
  if (weeklyFullExperienceLessonKeySet.has(key)) return 'full_experience';
  if (weeklyDisplayLessonKeySet.has(key)) return 'showcase';
  return null;
}
