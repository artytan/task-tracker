export type DepartmentDTO = {
  id: string;
  name: string;
  code: string;
};

export type AttacheSummaryDTO = {
  id: string;
  fullName: string;
  email: string;
  department: DepartmentDTO | null;
};

export type SupervisorSummaryDTO = {
  id: string;
  fullName: string;
  email: string;
  department: DepartmentDTO | null;
};

export type PlacementListItemDTO = {
  placementId: string;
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
