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

export type TaskDetailDTO = TaskListItemDTO & {
  supervisor: { id: string; fullName: string };
  attache: { id: string; fullName: string };
  updates: TaskUpdateDTO[];
  reviews: TaskReviewDTO[];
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
