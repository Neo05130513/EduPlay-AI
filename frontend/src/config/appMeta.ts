export type StandaloneAppKind = 'student' | 'teacher' | 'parent' | 'admin' | 'test';

export interface StandaloneAppMeta {
  title: string;
  subtitle: string;
  badge: string;
}

export const standaloneAppMeta: Record<StandaloneAppKind, StandaloneAppMeta> = {
  student: {
    title: 'EduPlay 学生端',
    subtitle: '放学后按今天所学内容继续学习',
    badge: 'STUDENT APP',
  },
  teacher: {
    title: 'EduPlay 教师端',
    subtitle: '筛课、布置、追踪课堂执行进度',
    badge: 'TEACHER APP',
  },
  parent: {
    title: 'EduPlay 家长端',
    subtitle: '查看今日任务与家庭陪学建议',
    badge: 'PARENT APP',
  },
  admin: {
    title: 'EduPlay 管理端',
    subtitle: '查看全量覆盖、迁移优先级与运营风险',
    badge: 'ADMIN APP',
  },
  test: {
    title: 'EduPlay 测试台',
    subtitle: '用于联调、验收与项目快照检查',
    badge: 'TEST LAB',
  },
};
