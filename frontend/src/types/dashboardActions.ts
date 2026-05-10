export interface DashboardActionMeta {
  source: 'eduplay_frontend';
  updatedAt: string;
}

export type IssueHandlingStatus = 'pending' | 'in_progress' | 'resolved' | 'reopened';

export interface IssueHandlingRecord {
  itemKey: string;
  status: IssueHandlingStatus;
  owner: string | null;
  note: string | null;
  updatedAt: string | null;
  resolvedAt?: string | null;
  reopenedAt?: string | null;
  reopenCount?: number;
}

export interface DashboardActionEnvelope<T> {
  snapshot: T;
  meta: DashboardActionMeta;
}

export interface TeacherAssignmentSnapshot {
  lessonKeys: string[];
  lastPublishedAt: string | null;
}

export interface AdminConfigActionSnapshot {
  action: string | null;
  lastAppliedAt: string | null;
}

export interface StudentProgressRecord {
  lessonKey: string;
  lessonTitle: string;
  subject: string;
  status: 'not_started' | 'in_progress' | 'completed';
  completedStages: number;
  updatedAt: string | null;
  gameScore?: number;
  gameRank?: string | null;
  gameCompletedAt?: string | null;
  gameKnowledgeBadges?: string[];
  gameMistakeTraps?: string[];
  gameRepairedTraps?: string[];
  gameEnergyLeft?: number;
  gameComboBest?: number;
  gameLevelCount?: number;
}

export interface StudentProgressSnapshot {
  records: StudentProgressRecord[];
}

export interface IssueHandlingSnapshot {
  records: IssueHandlingRecord[];
}

export type TeacherAssignmentPayload =
  | TeacherAssignmentSnapshot
  | DashboardActionEnvelope<TeacherAssignmentSnapshot>;

export type StudentProgressPayload =
  | StudentProgressSnapshot
  | DashboardActionEnvelope<StudentProgressSnapshot>;

export type IssueHandlingPayload =
  | IssueHandlingSnapshot
  | DashboardActionEnvelope<IssueHandlingSnapshot>;

export type AdminConfigActionPayload =
  | AdminConfigActionSnapshot
  | DashboardActionEnvelope<AdminConfigActionSnapshot>;
