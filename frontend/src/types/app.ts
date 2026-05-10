import type { LessonSummary } from '../types/student';

export type AppMode = 'student' | 'teacher' | 'parent' | 'admin' | 'test';
export type AdminCoverageType = 'real' | 'template' | 'placeholder';

export interface TeacherDashboardStats {
  totalLessons: number;
  subjectCount: number;
  readyLessons: number;
  lessonPool: LessonSummary[];
  studentProgressRecords: Array<{
    lessonKey: string;
    lessonTitle: string;
    subject: string;
    status: 'not_started' | 'in_progress' | 'completed';
    completedStages: number;
    updatedAt: string | null;
  }>;
  groupedLessons: Array<{
    subject: string;
    lessons: LessonSummary[];
  }>;
  featuredLessons: LessonSummary[];
  assignmentPresets: Array<{
    title: string;
    target: string;
    window: string;
    mode: string;
    status: string;
    lessonCount: number;
    lessonTitles: string[];
  }>;
  assignmentChecklist: string[];
  deliveryHeadline: {
    showcaseLessons: number;
    fullExperienceLessons: number;
    realGameplayLessons: number;
    templateGameplayLessons: number;
  };
  talkingPoints: string[];
  classExecutionOverview: Array<{
    className: string;
    assignedCount: number;
    activeStudents: number;
    completionRate: string;
    completedStudents: number;
    inProgressStudents: number;
    notStartedStudents: number;
  }>;
  studentSnapshots: Array<{
    className: string;
    stageSummary: string[];
    students: Array<{
      name: string;
      status: string;
      progress: string;
      stage: string;
      taskBreakdown: string[];
      note: string;
      riskLevel: string;
      followUpTimeline: string[];
      promptActions: string[];
      reminderStatus: string;
      reminderHistory: string[];
    }>;
  }>;
}

export interface ParentDashboardStats {
  recommendedLessons: LessonSummary[];
  subjectHighlights: Array<{
    subject: string;
    totalLessons: number;
    readyLessons: number;
  }>;
}

export interface AdminGameplayMixItem {
  key: AdminCoverageType;
  label: string;
  count: number;
  share: string;
  description: string;
}

export interface AdminDeliveryMixItem {
  key: 'full_experience' | 'showcase';
  label: string;
  count: number;
  share: string;
  description: string;
}

export interface AdminBindingSample extends LessonSummary {
  coverageType: AdminCoverageType;
  bindingLabel: string;
  migrationPriority: 'P0' | 'P1' | 'P2';
  migrationReason: string;
  migrationAction: string;
  demoRole: string;
}

export interface AdminPriorityLane {
  level: 'P0' | 'P1' | 'P2';
  title: string;
  description: string;
  lessons: AdminBindingSample[];
}

export interface AdminSubjectCoverage {
  subject: string;
  totalLessons: number;
  realLessons: number;
  templateLessons: number;
  placeholderLessons: number;
  fullExperienceLessons: number;
}

export interface AdminMaturityLane {
  key: 'full_experience' | 'showcase' | 'placeholder';
  label: string;
  count: number;
  description: string;
}

export interface AdminDashboardStats {
  mappedLessons: number;
  placeholderLessons: number;
  lessonPool: LessonSummary[];
  usageSnapshot: {
    assignedLessons: number;
    activeLessons: number;
    completedLessons: number;
    unusedLessons: number;
  };
  usageBySubject: Array<{
    subject: string;
    assignedLessons: number;
    activeLessons: number;
    completedLessons: number;
  }>;
  usageFunnel: Array<{
    label: string;
    count: number;
    share: string;
  }>;
  usageRisks: {
    stalledLessons: Array<{
      lessonTitle: string;
      subject: string;
      reason: string;
    }>;
    lowConversionSubjects: Array<{
      subject: string;
      conversionRate: string;
      reason: string;
    }>;
  };
  bySubject: Array<{
    subject: string;
    totalLessons: number;
    placeholderLessons: number;
  }>;
  sampleBindings: LessonSummary[];
  bindingSummary: {
    readyCount: number;
    placeholderCount: number;
    nextMigrationLesson: string;
  };
  operationHints: string[];
  priorityQueue: Array<{
    lessonTitle: string;
    priority: string;
    action: string;
    owner: string;
    status: string;
    phase: string;
    nextAction: string;
    handoffHint: string;
    completionChecklist: string[];
  }>;
  groupedPriorityQueue: Array<{
    owner: string;
    items: Array<{
      lessonTitle: string;
      priority: string;
      action: string;
      status: string;
      phase: string;
      nextAction: string;
      handoffHint: string;
      completionChecklist: string[];
    }>;
  }>;
  configActions: string[];
  flowStages: string[];
  flowBoard: Array<{
    stage: string;
    items: string[];
    hint: string;
  }>;
  gameplayMix: AdminGameplayMixItem[];
  deliveryMix: AdminDeliveryMixItem[];
  maturityLanes: AdminMaturityLane[];
  bindingSamples: AdminBindingSample[];
  subjectCoverage: AdminSubjectCoverage[];
  migrationLanes: AdminPriorityLane[];
  talkingPoints: string[];
}
