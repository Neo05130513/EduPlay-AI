import type {
  AdminBindingSample,
  AdminCoverageType,
  AdminDashboardStats,
  AdminMaturityLane,
  AdminPriorityLane,
  ParentDashboardStats,
  TeacherDashboardStats,
} from '../types/app';
import type { LessonSummary } from '../types/student';

const formatShare = (count: number, total: number) => (total > 0 ? `${Math.round((count / total) * 100)}%` : '0%');

function resolveCoverageType(lesson: LessonSummary): AdminCoverageType {
  if (lesson.gameplayStatus !== 'prototype_ready') return 'placeholder';
  return lesson.prototypeKind === 'exclusive' ? 'real' : 'template';
}

const buildBindingLabel = (coverageType: AdminCoverageType, lesson: LessonSummary) =>
  coverageType === 'real'
    ? `真实玩法 · ${lesson.prototypeLabel ?? '专属玩法'}`
    : coverageType === 'template'
      ? `模板玩法 · ${lesson.prototypeLabel ?? lesson.playTemplate ?? '模板承接'}`
      : `占位玩法 · ${lesson.playTemplate ?? 'generic_task'}`;

function inferMigrationPriority(lesson: LessonSummary, coverageType: AdminCoverageType): 'P0' | 'P1' | 'P2' {
  if (coverageType === 'placeholder' && lesson.deliveryStatus === 'full_experience') return 'P0';
  if (coverageType === 'placeholder') return 'P1';
  if (coverageType === 'template' && lesson.deliveryStatus === 'full_experience') return 'P1';
  return 'P2';
}

function buildBindingSample(lesson: LessonSummary): AdminBindingSample {
  const coverageType = resolveCoverageType(lesson);
  return {
    ...lesson,
    coverageType,
    bindingLabel: buildBindingLabel(coverageType, lesson),
    migrationPriority: inferMigrationPriority(lesson, coverageType),
    migrationReason:
      coverageType === 'real'
        ? '已是演示强样板，优先作为本周讲解中的稳定案例。'
        : coverageType === 'template'
          ? lesson.deliveryStatus === 'full_experience'
            ? '已能完整体验，但仍依赖模板承接，适合作为下一批专属化候选。'
            : '已能展示任务流，可继续观察是否需要升级为更强沉浸体验。'
          : lesson.deliveryStatus === 'full_experience'
            ? '属于完整体验范围，但核心关卡仍是占位承接，优先级最高。'
            : '当前只承担展示覆盖，适合排入下一轮模板增强或专属迁移。',
    migrationAction:
      coverageType === 'real'
        ? '保持为演示样板，优先保障稳定性与讲解话术。'
        : coverageType === 'template'
          ? lesson.deliveryStatus === 'full_experience'
            ? '评估是否升级为更贴合学科语义的专属玩法页。'
            : '继续补强模板反馈、复盘文案和任务情境。'
          : `先补齐《${lesson.lessonTitle}》的核心闯关承接方式，再决定走模板增强还是专属迁移。`,
    demoRole:
      coverageType === 'real'
        ? '演示时用于证明 EduPlay AI 已具备真实可玩闭环'
        : coverageType === 'template'
          ? '演示时用于说明已把一批课次接入统一模板玩法'
          : '演示时用于说明覆盖边界与下一步迁移空间',
  };
}

export function buildDashboardData(lessons: LessonSummary[]) {
  const subjects = [...new Set(lessons.map((lesson) => lesson.subject))].sort((a, b) => a.localeCompare(b, 'zh-CN'));
  const groupedBySubject = subjects.map((subject) => ({
    subject,
    lessons: lessons.filter((lesson) => lesson.subject === subject),
  }));

  const featuredLessons = lessons.filter((lesson) => lesson.deliveryStatus === 'full_experience');
  const adminBindingSamples = lessons.map(buildBindingSample);
  const totalLessons = adminBindingSamples.length;
  const realLessons = adminBindingSamples.filter((lesson) => lesson.coverageType === 'real');
  const templateLessons = adminBindingSamples.filter((lesson) => lesson.coverageType === 'template');
  const placeholderLessons = adminBindingSamples.filter((lesson) => lesson.coverageType === 'placeholder');
  const fullExperienceLessons = adminBindingSamples.filter((lesson) => lesson.deliveryStatus === 'full_experience');
  const showcaseLessons = adminBindingSamples.filter((lesson) => lesson.deliveryStatus === 'showcase');
  const realGameplayLessons = adminBindingSamples.filter(
    (lesson) => lesson.coverageType === 'real' || lesson.coverageType === 'template'
  );

  const gameplayMix = [
    { key: 'real' as const, label: '真实玩法', count: realLessons.length, share: formatShare(realLessons.length, totalLessons), description: '专属玩法闭环，适合直接做学校演示中的代表案例。' },
    { key: 'template' as const, label: '模板玩法', count: templateLessons.length, share: formatShare(templateLessons.length, totalLessons), description: '已接入统一模板，可解释如何快速扩覆盖。' },
    { key: 'placeholder' as const, label: '占位玩法', count: placeholderLessons.length, share: formatShare(placeholderLessons.length, totalLessons), description: '仍有覆盖但体验较弱，是迁移排期的主要来源。' },
  ];

  const deliveryMix = [
    { key: 'full_experience' as const, label: '可完整体验', count: fullExperienceLessons.length, share: formatShare(fullExperienceLessons.length, totalLessons), description: '可从课程入口跑到任务结算，适合现场试用。' },
    { key: 'showcase' as const, label: '可展示覆盖', count: showcaseLessons.length, share: formatShare(showcaseLessons.length, totalLessons), description: '已纳入可解释范围，可展示绑定方式和迁移方向。' },
  ];

  const subjectCoverage = groupedBySubject.map((entry) => {
    const subjectLessons = adminBindingSamples.filter((lesson) => lesson.subject === entry.subject);
    return {
      subject: entry.subject,
      totalLessons: subjectLessons.length,
      realLessons: subjectLessons.filter((lesson) => lesson.coverageType === 'real').length,
      templateLessons: subjectLessons.filter((lesson) => lesson.coverageType === 'template').length,
      placeholderLessons: subjectLessons.filter((lesson) => lesson.coverageType === 'placeholder').length,
      fullExperienceLessons: subjectLessons.filter((lesson) => lesson.deliveryStatus === 'full_experience').length,
    };
  });

  const maturityLanes: AdminMaturityLane[] = [
    {
      key: 'full_experience',
      label: '完整体验池',
      count: fullExperienceLessons.length,
      description: '适合教师试用、学生现场跑通与学校直观看到闭环。',
    },
    {
      key: 'showcase',
      label: '展示覆盖池',
      count: showcaseLessons.length,
      description: '已能解释覆盖面与承接方式，适合用于教师选课与学校讲解。',
    },
    {
      key: 'placeholder',
      label: '待增强池',
      count: placeholderLessons.length,
      description: '仍需补玩法或增强反馈，是管理端最需要解释优先级的部分。',
    },
  ];

  const migrationLanes: AdminPriorityLane[] = [
    {
      level: 'P0',
      title: '先补完整体验里的占位课',
      description: '这批课已经进入完整体验范围，但核心承接仍偏弱，最适合优先投入。',
      lessons: adminBindingSamples.filter((lesson) => lesson.migrationPriority === 'P0').slice(0, 6),
    },
    {
      level: 'P1',
      title: '再补展示高频课的模板质量',
      description: '这批课承担覆盖说明职责，优先提升模板反馈和课堂讲解可信度。',
      lessons: adminBindingSamples.filter((lesson) => lesson.migrationPriority === 'P1').slice(0, 6),
    },
    {
      level: 'P2',
      title: '最后考虑专属化升级候选',
      description: '这批课当前已能支撑演示，可在后续视时间决定是否专属化。',
      lessons: adminBindingSamples.filter((lesson) => lesson.migrationPriority === 'P2').slice(0, 6),
    },
  ];

  const groupedPriorityQueue = [
    {
      owner: '玩法研发',
      items: [{ lessonTitle: migrationLanes[0].lessons[0]?.lessonTitle ?? '待补课次', priority: 'P0', action: '优先把完整体验范围里的占位课提升到能解释核心闯关的状态。', status: '排期中', phase: '开发中', nextAction: '先明确核心互动形式，再与学生端联调回流。', handoffHint: '完成模板增强后移交学生端与内容侧确认讲解口径。', completionChecklist: ['核心任务流可跑通', '回流动作已验证', '课堂演示能说清玩法价值'] }],
    },
    {
      owner: '内容策划',
      items: [{ lessonTitle: migrationLanes[1].lessons[0]?.lessonTitle ?? '待补课次', priority: 'P1', action: '继续压缩展示高频课中的占位比例，并补齐解释文案。', status: '进行中', phase: '需求整理', nextAction: '补齐学习目标、迁移原因和模板绑定说明。', handoffHint: '字段稳定后移交玩法侧确认承接方式。', completionChecklist: ['learningGoals 已补齐', '模板承接说明已补齐', '迁移优先级已明确'] }],
    },
    {
      owner: '运营说明',
      items: [{ lessonTitle: migrationLanes[2].lessons[0]?.lessonTitle ?? '待补课次', priority: 'P2', action: '整理演示中的讲解顺序，明确哪类课用于解释范围、哪类课用于解释质量。', status: '待开始', phase: '待联调', nextAction: '把代表课讲解口径同步到教师端与管理端。', handoffHint: '联调完成后交给验收侧串联演示脚本。', completionChecklist: ['代表课已选定', '讲解顺序已固定', '管理端与教师端口径一致'] }],
    },
  ];

  const teacherOverview: TeacherDashboardStats = {
    totalLessons,
    subjectCount: subjects.length,
    readyLessons: realGameplayLessons.length,
    lessonPool: lessons,
    studentProgressRecords: [],
    groupedLessons: groupedBySubject,
    featuredLessons,
    assignmentPresets: [
      { title: '本周完整体验课包', target: '二年级 1 班', window: '今天 18:00 - 21:00', mode: '先学后玩', status: '可直接布置', lessonCount: Math.min(4, featuredLessons.length), lessonTitles: featuredLessons.slice(0, 4).map((lesson) => lesson.lessonTitle) },
      { title: '语文展示课包', target: '一年级 2 班', window: '明天 09:00 - 11:00', mode: '直接开始闯关', status: '可展示', lessonCount: Math.min(3, groupedBySubject.find((group) => group.subject === '语文')?.lessons.length ?? 0), lessonTitles: (groupedBySubject.find((group) => group.subject === '语文')?.lessons ?? []).slice(0, 3).map((lesson) => lesson.lessonTitle) },
    ],
    assignmentChecklist: ['优先布置完整体验课次做课堂试用', '展示覆盖课次用于老师讲解与选课演示', '布置前先确认该课是专属、模板还是占位承接'],
    deliveryHeadline: { showcaseLessons: totalLessons, fullExperienceLessons: fullExperienceLessons.length, realGameplayLessons: realLessons.length, templateGameplayLessons: templateLessons.length },
    talkingPoints: [`教师端当前共有 ${totalLessons} 节可讲解课次，其中 ${fullExperienceLessons.length} 节可完整体验。`, `${realLessons.length} 节专属样板课适合做重点演示，${templateLessons.length} 节模板玩法用于快速扩展老师可布置范围。`, `剩余 ${placeholderLessons.length} 节仍在说明覆盖边界，可作为下一步迁移对象。`],
    classExecutionOverview: [
      { className: '二年级 1 班', assignedCount: 4, activeStudents: 26, completionRate: '73%', completedStudents: 19, inProgressStudents: 5, notStartedStudents: 2 },
      { className: '一年级 2 班', assignedCount: 3, activeStudents: 24, completionRate: '62%', completedStudents: 15, inProgressStudents: 6, notStartedStudents: 3 },
    ],
    studentSnapshots: [],
  };

  const parentOverview: ParentDashboardStats = {
    recommendedLessons: featuredLessons.slice(0, 8),
    subjectHighlights: groupedBySubject.map((entry) => ({ subject: entry.subject, totalLessons: entry.lessons.length, readyLessons: entry.lessons.filter((lesson) => lesson.gameplayStatus === 'prototype_ready').length })),
  };

  const adminOverview: AdminDashboardStats = {
    mappedLessons: totalLessons,
    placeholderLessons: placeholderLessons.length,
    lessonPool: lessons,
    usageSnapshot: {
      assignedLessons: 0,
      activeLessons: 0,
      completedLessons: 0,
      unusedLessons: 0,
    },
    usageBySubject: groupedBySubject.map((entry) => ({
      subject: entry.subject,
      assignedLessons: 0,
      activeLessons: 0,
      completedLessons: 0,
    })),
    usageFunnel: [
      { label: '教师已布置', count: 0, share: '0%' },
      { label: '学生已启动', count: 0, share: '0%' },
      { label: '学生已完成', count: 0, share: '0%' },
    ],
    usageRisks: {
      stalledLessons: [],
      lowConversionSubjects: [],
    },
    bySubject: groupedBySubject.map((entry) => ({ subject: entry.subject, totalLessons: entry.lessons.length, placeholderLessons: entry.lessons.filter((lesson) => lesson.gameplayStatus === 'placeholder').length })),
    sampleBindings: lessons,
    bindingSummary: { readyCount: lessons.filter((lesson) => lesson.gameplayStatus === 'prototype_ready').length, placeholderCount: lessons.filter((lesson) => lesson.gameplayStatus === 'placeholder').length, nextMigrationLesson: migrationLanes[0].lessons[0]?.lessonTitle ?? lessons.find((lesson) => lesson.gameplayStatus === 'placeholder')?.lessonTitle ?? '暂无' },
    operationHints: ['当前内容池已支持全量课次浏览与解释。', '当前重点是把真实玩法、模板承接和待迁移边界讲清楚。', '管理端当前承担交付解释职责，不承担完整 CMS 配置职责。'],
    priorityQueue: groupedPriorityQueue.flatMap((group) => group.items.map((item) => ({ ...item, owner: group.owner }))),
    groupedPriorityQueue,
    configActions: ['新建玩法绑定', '调整模板映射', '提交迁移排期'],
    flowStages: ['需求整理', '开发中', '待联调', '已上线'],
    flowBoard: [
      { stage: '需求整理', items: groupedPriorityQueue.flatMap((group) => group.items.filter((item) => item.phase === '需求整理').map((item) => `${item.priority} · ${item.lessonTitle}`)), hint: '补齐高频展示课的学习目标、模板承接说明与迁移原因。' },
      { stage: '开发中', items: groupedPriorityQueue.flatMap((group) => group.items.filter((item) => item.phase === '开发中').map((item) => `${item.priority} · ${item.lessonTitle}`)), hint: '优先提升完整体验课里的核心闯关承接质量。' },
      { stage: '待联调', items: groupedPriorityQueue.flatMap((group) => group.items.filter((item) => item.phase === '待联调').map((item) => `${item.priority} · ${item.lessonTitle}`)), hint: '确认管理端、教师端、学生端对同一节课的解释口径一致。' },
      { stage: '已上线', items: [], hint: '上线后进入课堂验证和下一轮范围扩充。' },
    ],
    gameplayMix,
    deliveryMix,
    maturityLanes,
    bindingSamples: adminBindingSamples,
    subjectCoverage,
    migrationLanes,
    talkingPoints: [`当前内容池共 ${totalLessons} 节课。`, `${realLessons.length} 节真实玩法用于证明不是 PPT 产品，${templateLessons.length} 节模板玩法用于快速扩覆盖。`, `${placeholderLessons.length} 节占位课清晰暴露了下一步迁移重点，管理端可以直接说明优先级。`],
  };

  return { teacherOverview, parentOverview, adminOverview };
}
