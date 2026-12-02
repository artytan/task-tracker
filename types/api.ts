export type DepartmentDTO = {
  id: string;
  name: string;
  code: string;
};

export type AttacheSummaryDTO = {
  id: string;
  fullName: string;
  email: string;
  isActive: boolean;
  department: DepartmentDTO | null;
};

export type SupervisorSummaryDTO = {
  id: string;
  fullName: string;
  email: string;
  isActive: boolean;
  department: DepartmentDTO | null;
};

export type PlacementStatus = "ACTIVE" | "COMPLETED" | "TERMINATED";

export type PlacementListItemDTO = {
  placementId: string;
  status: PlacementStatus;
  startDate: string;
  endDate: string;
  attache: AttacheSummaryDTO;
  supervisor: SupervisorSummaryDTO;
  department: DepartmentDTO;
};

export type TaskStatus =
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "RETURNED"
  | "COMPLETED";

export type TaskListItemDTO = {
  id: string;
  title: string;
  description: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: TaskStatus;
  dueDate: string | null;
  createdAt: string;
  attache?: { fullName: string };
  supervisor?: { fullName: string };
};

export type TaskUpdateDTO = {
  id: string;
  progressNote: string;
  challengeBlocker: string | null;
  createdAt: string;
};

export type TaskReviewDTO = {
  id: string;
  decision: "APPROVED" | "RETURNED";
  feedback: string | null;
  createdAt: string;
};

export type TaskAttachmentDTO = {
  id: string;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: string;
  uploadedBy: { id: string; fullName: string; role: "ADMIN" | "SUPERVISOR" | "ATTACHE" };
};

export type TaskDetailDTO = TaskListItemDTO & {
  supervisor: { id: string; fullName: string };
  attache: { id: string; fullName: string };
  updates: TaskUpdateDTO[];
  reviews: TaskReviewDTO[];
  attachments: TaskAttachmentDTO[];
};

export type RequestPasswordResetResponse = {
  ok: boolean;
  found?: boolean;
  devToken?: string;
  expiresAt?: string;
  expiresInSeconds?: number;
  message?: string;
};

export type VerifyResetTokenResponse = {
  ok: boolean;
  valid: boolean;
  expiresInSeconds?: number;
};

export type ResetPasswordResponse = {
  ok: boolean;
};

export type DepartmentListDTO = {
  id: string;
  name: string;
  code: string;
  userCount: number;
  placementCount: number;
};

export type AdminStatsDTO = {
  supervisors: number;
  attaches: number;
  activeTasks: number;
  placements: number;
};
export type SupervisorListItemDTO = {
  id: string;
  fullName: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  department: DepartmentDTO | null;
};

export type AttentionFlag = "NO_WORK" | "QUIET" | "OVERDUE";

export type AttacheWorkloadDTO = {
  attacheId: string;
  fullName: string;
  supervisorId: string;
  supervisorName: string;
  flags: AttentionFlag[];
  openTasks: number;
  awaitingReview: number;
  overdueTasks: number;
  completedTasks: number;
  totalTasks: number;
  /** Days without work (NO_WORK) or without activity (QUIET); null otherwise. */
  idleDays: number | null;
};

export type ActivityDayDTO = { date: string; count: number };

export type AnalyticsDTO = {
  summary: { attaches: number; noWork: number; quiet: number; overdue: number };
  quietDays: number;
  statusCounts: Record<TaskStatus, number>;
  weekly: { weekStart: string; assigned: number; completed: number }[];
  attaches: AttacheWorkloadDTO[];
  /** Submitted tasks waiting on a supervisor, longest wait first. */
  reviewBacklog: {
    taskId: string;
    title: string;
    attacheName: string;
    supervisorName: string;
    waitingDays: number;
  }[];
  /** Open (not completed) tasks by priority. */
  priorityMix: { LOW: number; MEDIUM: number; HIGH: number };
  returnRate: { reviews: number; returned: number };
  /** Active placements ending within 14 days (or already past their end date). */
  placementsEnding: {
    attacheName: string;
    supervisorName: string;
    endDate: string;
    daysLeft: number;
    completed: number;
    total: number;
  }[];
  placementMix: { ACTIVE: number; COMPLETED: number; TERMINATED: number };
  placementsPerMonth: { month: string; count: number }[];
  activity: ActivityDayDTO[];
  /** Admin only (empty for supervisors). */
  departments: { id: string; name: string; code: string; attaches: number; tasks: number; completed: number }[];
  supervisors: {
    id: string;
    fullName: string;
    attaches: number;
    tasks: number;
    noWork: number;
    quiet: number;
    overdue: number;
    awaitingReview: number;
    oldestWaitDays: number;
    reviews: number;
    returned: number;
  }[];
};

export type AttacheAnalyticsDTO = {
  placement: {
    startDate: string;
    endDate: string;
    totalDays: number;
    daysElapsed: number;
    daysLeft: number;
    supervisorName: string;
    department: string;
    status: PlacementStatus;
  } | null;
  deadlines: { taskId: string; title: string; status: TaskStatus; dueDate: string; daysUntil: number }[];
  activity: ActivityDayDTO[];
  firstTimeApproval: { firstTime: number; completed: number };
  avgTurnaroundDays: number | null;
  latestFeedback: {
    taskId: string;
    title: string;
    decision: "APPROVED" | "RETURNED";
    feedback: string | null;
    createdAt: string;
  } | null;
  weekly: { weekStart: string; updates: number; approved: number }[];
};
